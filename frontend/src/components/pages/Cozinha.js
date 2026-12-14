import { Skeleton, SkeletonCard } from '../ui/Skeleton';
import { pedidosService, notificacoesService } from '../../services/dominios';
import { Button, Card, PageHeader } from '../ui';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
    FiClock, FiCoffee, FiCheckCircle, FiAlertCircle, 
    FiRefreshCw, FiBell, FiUser
} from 'react-icons/fi';
import '../../assets/css/Operacao.css';
import { toast } from 'react-toastify';

    const getStatusConfig = (status) => {
        const configs = {
            'pendente': { 
                label: 'Pendente', 
                cor: '#d4a84a', 
                icon: FiClock,
                bg: '#f5edd4'
            },
            'preparo': { 
                label: 'Em preparo', 
                cor: '#5a7a8c', 
                icon: FiCoffee,
                bg: '#dce8ec'
            },
            'pronto': { 
                label: 'Pronto', 
                cor: '#6b8c4a', 
                icon: FiCheckCircle,
                bg: '#dce8d0'
            }
        };
        return configs[status] || { 
            label: status, 
            cor: '#b0a89c', 
            icon: FiAlertCircle,
            bg: '#f0ede8'
        };
    };


const agruparPedidos = pedidos => {
    const grupos = new Map();
    for (const pedido of pedidos) {
        const status = pedido.status_atual;
        const chave = JSON.stringify([pedido.comanda_id, pedido.produto_id, status, pedido.observacao || '', status === 'pendente' ? null : pedido.responsavel_status_id ?? pedido.id, status === 'pendente' ? null : pedido[`${status}_por_nome`]]);
        if (!grupos.has(chave)) grupos.set(chave, { ...pedido, chave, ids: [], quantidades: [], quantidade: 0, itens: [] });
        const grupo = grupos.get(chave);
        grupo.ids.push(pedido.id);
        grupo.itens.push(pedido);
        grupo.quantidades.push(Number(pedido.quantidade));
        grupo.quantidade += Number(pedido.quantidade);
        if (new Date(pedido.status_created_at) < new Date(grupo.status_created_at)) grupo.status_created_at = pedido.status_created_at;
    }
    return [...grupos.values()];
};

    const PedidoCard = ({ pedido, status, acao, labelBotao, corBotao, atualizarStatus, enviarNotificacao, ocupado, notificando }) => {
        const config = getStatusConfig(status);
        const StatusIcon = config.icon;
        const tempoPronto = status === 'pronto' ? Math.floor((new Date() - new Date(pedido.status_created_at || pedido.updated_at)) / 60000) : 0;
        const idsAlerta = pedido.itens.filter(item => Math.floor((Date.now() - new Date(item.status_created_at || item.updated_at)) / 60000) >= 5).map(item => item.id);
        const mostrarNotificacao = status === 'pronto' && idsAlerta.length > 0;

        return (
            <div className="pedido-card">
                <div className="pedido-card-header">
                    <div className="pedido-card-mesa">
                        
                        <strong>Mesa {pedido.numero_mesa}</strong>
                    </div>
                    <span className="pedido-card-status" style={{ color: config.cor }}>
                        <StatusIcon size={14} />
                        {config.label}
                    </span>
                </div>
                <div className="pedido-card-body">
    <strong className="pedido-card-produto">{pedido.produto_nome}</strong>
    <span className="pedido-card-quantidade">
        {Number(pedido.quantidade).toLocaleString('pt-BR')}×
    </span>
</div>
{pedido.ids.length > 1 && <div className="op-pedido-agrupado">{pedido.ids.length} pedidos agrupados · {pedido.quantidades.map(q => q.toLocaleString('pt-BR')).join(' + ')} unidades</div>}
{pedido.observacao && (
    <div className="op-pedido-observacao">
        <strong>Observação:</strong> {pedido.observacao}
    </div>
)}
                {status !== 'pendente' && (
    <div className="op-pedido-responsavel">
        <span className="op-responsavel-icone">
            <FiUser size={14} />
        </span>
        <span className="op-responsavel-texto">
            <small>{status === 'preparo' ? 'Em preparo por' : 'Finalizado por'}</small>
            <strong>{pedido[`${status}_por_nome`] || 'Não registrado'}</strong>
        </span>
    </div>
)}
                <div className="pedido-card-footer">
                    <div className="pedido-card-footer-left">
                        <small>{Math.max(0, Math.floor((Date.now() - new Date(pedido.created_at)) / 60000))} min desde {pedido.ids.length > 1 ? 'o primeiro pedido' : 'o pedido'}</small>
                        {status === 'pronto' && (
                            <small style={{ color: tempoPronto >= 5 ? '#dc3545' : '#6c757d' }}>
                                {pedido.ids.length > 1 ? 'Primeiro pronto há' : 'Pronto há'} {tempoPronto} min
                            </small>
                        )}
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                        {mostrarNotificacao && (
                            <Button
                                className="btn btn-warning"
                                onClick={() => enviarNotificacao(idsAlerta)}
                                disabled={notificando}
                                style={{ padding: '6px 10px', fontSize: 12 }}
                            >
                                <FiBell size={14} />
                            </Button>
                        )}
                        {acao && (
                            <button
                                className={`btn ${corBotao}`}
                                onClick={() => atualizarStatus(pedido.ids, acao)}
                                disabled={ocupado}
                            >
                                {labelBotao}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );
    };


function Cozinha() {
    const [pedidos, setPedidos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [atualizando, setAtualizando] = useState(false);
    const [notificando, setNotificando] = useState({});

    const consultando = useRef(false);
    const mutacoes = useRef(new Set());
    const versao = useRef(0);
    const [ocupados, setOcupados] = useState({});
    const [erro, setErro] = useState(false);
    const carregarPedidos = useCallback(async (manual = false) => {
        if (consultando.current || mutacoes.current.size) return;
        consultando.current = true;
        const atual = versao.current;
        if (manual) setAtualizando(true);
        try {
            const response = await pedidosService.get('/pedidos/cozinha');
            if (atual === versao.current) setPedidos(response.data.filter(p => p.status_atual !== 'entregue').sort((a,b) => new Date(a.created_at) - new Date(b.created_at)));
            setErro(false);
        } catch (error) {
            setErro(true);
        } finally {
            consultando.current = false;
            setAtualizando(false);
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        carregarPedidos();
        const interval = setInterval(() => carregarPedidos(), 5000);
        return () => clearInterval(interval);
    }, [carregarPedidos]);

    const atualizarStatus = async (ids, status) => {
        if (ids.some(id => mutacoes.current.has(id))) return;
        ids.forEach(id => mutacoes.current.add(id));
        versao.current++;
        setOcupados(prev => ({ ...prev, ...Object.fromEntries(ids.map(id => [id, true])) }));
        try {
            await pedidosService.put('/pedidos/grupo/status', { ids, status });
            setPedidos(prev => prev.filter(p => !ids.includes(p.id)));
            toast.success('Status atualizado com sucesso!');
        } catch (error) {
            toast.error(error.response?.data?.mensagem || 'Erro ao atualizar pedidos');
        } finally {
            ids.forEach(id => mutacoes.current.delete(id));
            setOcupados(prev => ({ ...prev, ...Object.fromEntries(ids.map(id => [id, false])) }));
            carregarPedidos();
        }
    };

    const enviarNotificacao = async ids => {
        setNotificando(prev => ({ ...prev, ...Object.fromEntries(ids.map(id => [id, true])) }));
        try {
            const resultados = await Promise.allSettled(ids.map(id => {
                const pedido = pedidos.find(p => p.id === id);
                return notificacoesService.post('/notificacoes', { mensagem: `Pedido da Mesa ${pedido.numero_mesa} - ${pedido.produto_nome} está pronto há mais de 5 minutos!`, pedido_id: id, alerta: true });
            }));
            const falhas = resultados.filter(r => r.status === 'rejected').length;
            if (falhas) toast.error(`${falhas} alerta(s) não enviado(s). Atualize os pedidos e tente novamente.`);
            else toast.success('Notificação enviada para o atendente!');
        } finally {
            setNotificando(prev => ({ ...prev, ...Object.fromEntries(ids.map(id => [id, false])) }));
        }
    };

    const grupos = agruparPedidos(pedidos);
    const pedidosPendentes = grupos.filter(p => p.status_atual === 'pendente');
    const pedidosPreparo = grupos.filter(p => p.status_atual === 'preparo');
    const pedidosProntos = grupos.filter(p => p.status_atual === 'pronto');

    if (loading && pedidos.length === 0) {
        return (
            <div className="skeleton-container">
                <PageHeader className="page-header">
                    <div>
                        <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <FiCoffee size={28} color="var(--primary)" />
                            Cozinha
                        </h1>
                        <p className="text-muted">Gerencie os pedidos em tempo real</p>
                    </div>
                    <Skeleton height={40} width={140}/>
                </PageHeader>
                <div className="cozinha-grid op-cozinha">
                    <Card className="card">
                        <div className="imp-sk-stack"><Skeleton width="55%" height={20}/><SkeletonCard kind="detail"/><SkeletonCard kind="detail"/></div>
                    </Card>
                    <Card className="card">
                        <div className="imp-sk-stack"><Skeleton width="55%" height={20}/><SkeletonCard kind="detail"/><SkeletonCard kind="detail"/></div>
                    </Card>
                    <Card className="card">
                        <div className="imp-sk-stack"><Skeleton width="55%" height={20}/><SkeletonCard kind="detail"/><SkeletonCard kind="detail"/></div>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <>

            <PageHeader className="page-header">
                <div>
                    <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <FiCoffee size={28} color="var(--primary)" />
                        Cozinha
                    </h1>
                    <p className="text-muted">Gerencie os pedidos em tempo real</p>
                </div>
                <Button 
                    className="btn btn-secondary" 
                    onClick={() => carregarPedidos(true)}
                    disabled={atualizando}
                    style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                >
                    <FiRefreshCw size={16} className={atualizando ? 'spinning' : ''} />
                    {atualizando ? 'Atualizando...' : 'Atualizar'}
                </Button>
            </PageHeader>

            <div className="op-toolbar"><span>{erro ? "Falha na atualização. Tentando novamente…" : "Atualização automática a cada 5 segundos"}</span></div>
            {pedidos.length === 0 ? (
                <Card className="card empty-state">
                    <FiCheckCircle size={48} color="var(--green)" />
                    <h3>Tudo em ordem!</h3>
                    <p className="text-muted">Nenhum pedido pendente no momento</p>
                </Card>
            ) : (
                <div className="cozinha-grid op-cozinha">
                    <Card className="card card-cozinha">
                        <h2 className="cozinha-title" style={{ color: '#d4a84a' }}>
                            <FiClock size={20} />
                            Pendentes
                            <span className="cozinha-badge">{pedidosPendentes.length}</span>
                        </h2>
                        {pedidosPendentes.length === 0 ? (
                            <p className="text-muted">Nenhum pedido pendente</p>
                        ) : (
                            <div className="pedidos-scroll">
                                {pedidosPendentes.map(pedido => (
                                    <PedidoCard
                                        key={pedido.chave}
                                        pedido={pedido}
                                        ocupado={pedido.ids.some(id => ocupados[id])} notificando={pedido.ids.some(id => notificando[id])} atualizarStatus={atualizarStatus} enviarNotificacao={enviarNotificacao}
                                        status="pendente"
                                        acao="preparo"
                                        labelBotao="Iniciar Preparo"
                                        corBotao="btn-primary"
                                    />
                                ))}
                            </div>
                        )}
                    </Card>

                    <Card className="card card-cozinha">
                        <h2 className="cozinha-title" style={{ color: '#5a7a8c' }}>
                            <FiCoffee size={20} />
                            Em preparo
                            <span className="cozinha-badge">{pedidosPreparo.length}</span>
                        </h2>
                        {pedidosPreparo.length === 0 ? (
                            <p className="text-muted">Nenhum pedido em preparo</p>
                        ) : (
                            <div className="pedidos-scroll">
                                {pedidosPreparo.map(pedido => (
                                    <PedidoCard
                                        key={pedido.chave}
                                        pedido={pedido}
                                        ocupado={pedido.ids.some(id => ocupados[id])} notificando={pedido.ids.some(id => notificando[id])} atualizarStatus={atualizarStatus} enviarNotificacao={enviarNotificacao}
                                        status="preparo"
                                        acao="pronto"
                                        labelBotao="Marcar Pronto"
                                        corBotao="btn-success"
                                    />
                                ))}
                            </div>
                        )}
                    </Card>

                    <Card className="card card-cozinha">
                        <h2 className="cozinha-title" style={{ color: '#6b8c4a' }}>
                            <FiCheckCircle size={20} />
                            Prontos
                            <span className="cozinha-badge">{pedidosProntos.length}</span>
                        </h2>
                        {pedidosProntos.length === 0 ? (
                            <p className="text-muted">Nenhum pedido pronto</p>
                        ) : (
                            <div className="pedidos-scroll">
                                {pedidosProntos.map(pedido => (
                                    <PedidoCard
                                        key={pedido.chave}
                                        pedido={pedido}
                                        ocupado={pedido.ids.some(id => ocupados[id])} notificando={pedido.ids.some(id => notificando[id])} atualizarStatus={atualizarStatus} enviarNotificacao={enviarNotificacao}
                                        status="pronto"
                                    />
                                ))}
                            </div>
                        )}
                    </Card>
                </div>
            )}
        </>
    );
}

export default Cozinha;
