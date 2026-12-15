import { correspondeBusca } from '../../utils/busca';
import { Skeleton, SkeletonCard, SkeletonTable, SkeletonFilters } from '../ui/Skeleton';
import { paginarLista } from '../../utils/paginacao';
import { produtosService, comandasService, pedidosService } from '../../services/dominios';
import AdicionarItensModal from '../modals/Atendente/AdicionarItensModal';
import AdicionarItemModal from '../modals/Atendente/AdicionarItemModal';
import RemoverItemModal from '../modals/Atendente/RemoverItemModal';
import FecharComandaModal from '../modals/Atendente/FecharComandaModal';
import { Button, Card, DataTable, EmptyState, IconButton, PageHeader, Pagination, SearchBox } from '../ui';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { FiPlus, FiTrash2, FiSearch, FiX, FiCoffee, FiClipboard, FiCheckCircle, FiClock, FiAlertCircle, FiChevronLeft, FiChevronRight, FiCheckSquare, FiSquare, FiArrowRight } from 'react-icons/fi';
import '../../assets/css/Operacao.css';
import '../../assets/css/ComandaAtendimento.css';
import { toast } from 'react-toastify';

function formatarTempo(data) {
    const minutos = Math.max(0, Math.floor((Date.now() - new Date(data).getTime()) / 60000));
    if (!Number.isFinite(minutos)) return '—';
    if (minutos < 60) return `${minutos} min`;
    if (minutos < 1440) return `${Math.floor(minutos / 60)} h ${minutos % 60} min`;
    const dias = Math.floor(minutos / 1440);
    return `${dias} ${dias === 1 ? 'dia' : 'dias'}`;
}

function Atendente() {
    const [buscaMesa, setBuscaMesa] = useState('');
    const [filtro, setFiltro] = useState('todas');
    const [categoria, setCategoria] = useState('');
    const consultandoComandas = useRef(false);
    const [produtos, setProdutos] = useState([]);
    const [busca, setBusca] = useState('');
    const [comandas, setComandas] = useState([]);
    const [comandaAtual, setComandaAtual] = useState(null);
    const [itensComanda, setItensComanda] = useState([]);
    const [mostrarProdutos, setMostrarProdutos] = useState(false);
    const [numeroMesa, setNumeroMesa] = useState('');
    const [nomeCliente, setNomeCliente] = useState('');
    const [loadingInicial, setLoadingInicial] = useState(true);
    const [loadingAcao, setLoadingAcao] = useState(false);
    const [modalAberto, setModalAberto] = useState(false);
    const [produtoSelecionado, setProdutoSelecionado] = useState(null);
    const [quantidade, setQuantidade] = useState('1');
    const [observacao, setObservacao] = useState('');
    const [statusPedidos, setStatusPedidos] = useState([]);
    const [modalConfirmacao, setModalConfirmacao] = useState(null);
    const [modalFecharComanda, setModalFecharComanda] = useState(false);
    const [paginaProdutos, setPaginaProdutos] = useState(1);
    const itensPorPagina = 15;
    const [multipla, setMultipla] = useState(false);
    const [selecionados, setSelecionados] = useState([]);
    const [revisao, setRevisao] = useState(false);
    const atualId = useRef(null);
    const limparSelecao = () => { setSelecionados([]); setMultipla(false); setRevisao(false); };
    const podeTrocar = () => !loadingAcao && !modalAberto && !modalConfirmacao && !modalFecharComanda && !revisao && (!selecionados.length || window.confirm('Descartar os produtos selecionados?'));
    const desselecionar = () => {
        atualId.current = null;
        setComandaAtual(null); setItensComanda([]); setStatusPedidos([]); setMostrarProdutos(false); limparSelecao();
    };
    useEffect(() => {
        const clicar = e => {
            if (!comandaAtual || e.defaultPrevented || !(e.target instanceof Element)) return;
            if (e.target.closest('.card, .op-resumo, .imp-modal-overlay, .modal-overlay, .Toastify, button, input, select, textarea, a, nav, aside, [role="button"], [role="dialog"]')) return;
            if (!loadingAcao && !modalAberto && !modalConfirmacao && !modalFecharComanda && !revisao && (!selecionados.length || window.confirm('Descartar os produtos selecionados?'))) {
                atualId.current = null;
                setComandaAtual(null); setItensComanda([]); setStatusPedidos([]); setMostrarProdutos(false); setSelecionados([]); setMultipla(false);
            }
        };
        document.addEventListener('click', clicar);
        return () => document.removeEventListener('click', clicar);
    }, [comandaAtual, loadingAcao, modalAberto, modalConfirmacao, modalFecharComanda, revisao, selecionados]);
    const alternarProduto = produto => setSelecionados(prev => prev.some(p => p.id === produto.id) ? prev.filter(p => p.id !== produto.id) : [...prev, { ...produto, chave: `${produto.id}-${Date.now()}`, quantidade: '1', observacao: '' }]);
    const confirmarMultiplos = async () => {
        if (loadingAcao || !comandaAtual || !selecionados.length || selecionados.some(p => !Number.isSafeInteger(Number(p.quantidade)) || Number(p.quantidade) < 1)) return;
        setLoadingAcao(true);
        try {
            await comandasService.post('/comandas/itens', { comanda_id: comandaAtual.id, itens: selecionados.map(p => ({ produto_id: p.id, quantidade: Number(p.quantidade), observacao: p.observacao || null })) });
            limparSelecao();
            await Promise.all([carregarItensComanda(comandaAtual.id), carregarStatusPedidos(comandaAtual.id), carregarComandas()]);
            toast.success('Pedidos adicionados com sucesso!');
        } catch (error) { toast.error(error.response?.data?.mensagem || 'Erro ao adicionar pedidos'); }
        finally { setLoadingAcao(false); }
    };

    useEffect(() => {
        const interval = setInterval(() => {
            if (comandaAtual) {
                carregarStatusPedidos(comandaAtual.id);
                carregarItensComanda(comandaAtual.id);
            }
        }, 5000);
        return () => clearInterval(interval);
    }, [comandaAtual]);

    const carregarProdutos = useCallback(async () => {
        try {
            const response = await produtosService.get('/produtos');
            setProdutos(response.data.filter(p=>Number(p.disponivel_venda ?? 1)===1));
        } catch (error) {
            console.error('Erro ao carregar produtos', error);
            toast.error('Erro ao carregar produtos');
        }
    }, []);

    const carregarComandas = useCallback(async (silencioso = false) => {
        if (consultandoComandas.current) return;
        consultandoComandas.current = true;
        try {
            const response = await comandasService.get('/comandas');
            setComandas(response.data);
        } catch (error) {
            console.error('Erro ao carregar comandas', error);
            if (!silencioso) toast.error('Erro ao carregar comandas');
        } finally { consultandoComandas.current = false; }
    }, []);

    useEffect(() => {
        const timer = setInterval(() => carregarComandas(true), 5000);
        return () => clearInterval(timer);
    }, [carregarComandas]);

    const carregarDadosIniciais = useCallback(async () => {
        setLoadingInicial(true);
        try {
            await Promise.all([
                carregarProdutos(),
                carregarComandas()
            ]);
        } catch (error) {
            console.error('Erro ao carregar dados iniciais', error);
        } finally {
            setLoadingInicial(false);
        }
    }, [carregarProdutos, carregarComandas]);

    useEffect(() => {
        carregarDadosIniciais();
    }, [carregarDadosIniciais]);

    const carregarItensComanda = async (comandaId) => {
        try {
            const response = await comandasService.get(`/comandas/${comandaId}/itens`);
            if (atualId.current === comandaId) setItensComanda(response.data);
        } catch (error) {
            console.error('Erro ao carregar itens', error);
        }
    };

    const carregarStatusPedidos = async (comandaId) => {
        try {
            const response = await comandasService.get(`/comandas/${comandaId}/pedidos/status`);
            if (atualId.current === comandaId) setStatusPedidos(response.data);
        } catch (error) {
            console.error('Erro ao carregar status', error);
        }
    };

    const criarComanda = async () => {
        if (!Number.isSafeInteger(Number(numeroMesa)) || Number(numeroMesa) <= 0 || !nomeCliente.trim()) {
            toast.warning('Informe um número de mesa válido e o nome do cliente');
            return;
        }

        if (!podeTrocar()) return;
        setLoadingAcao(true);
        try {
            const response = await comandasService.post('/comandas', {
                numero_mesa: parseInt(numeroMesa),
                nome_cliente: nomeCliente.trim()
            });
            limparSelecao();
            atualId.current = response.data.id;
            setItensComanda([]); setStatusPedidos([]);
            setComandaAtual(response.data);
            setNumeroMesa('');
            setNomeCliente('');
            setMostrarProdutos(true);
            await carregarComandas();
            await carregarItensComanda(response.data.id);
            toast.success(`Comanda da Mesa ${response.data.numero_mesa} criada!`);
        } catch (error) {
            console.error('Erro ao criar comanda', error);
            toast.error('Erro ao criar comanda');
        } finally {
            setLoadingAcao(false);
        }
    };

    const abrirModal = (produto) => {
        setProdutoSelecionado(produto);
        setQuantidade('1');
        setObservacao('');
        setModalAberto(true);
    };

    const fecharModal = () => {
        setModalAberto(false);
        setProdutoSelecionado(null);
        setQuantidade('1');
        setObservacao('');
    };

    const confirmarAdicionarItem = async () => {
        if (!produtoSelecionado) return;
        
        if (!Number.isInteger(Number(quantidade)) || Number(quantidade) <= 0) {
            toast.warning('Digite uma quantidade válida');
            return;
        }

        setLoadingAcao(true);
        try {
            await comandasService.post('/comandas/itens', {
                comanda_id: comandaAtual.id,
                produto_id: produtoSelecionado.id,
                quantidade: parseFloat(quantidade),
                observacao: observacao || null
            });
            await carregarItensComanda(comandaAtual.id);
            await carregarStatusPedidos(comandaAtual.id);
            await carregarComandas();
            fecharModal();
            toast.success('Item adicionado com sucesso!');
        } catch (error) {
            console.error('Erro ao adicionar item', error);
            toast.error('Erro ao adicionar item');
        } finally {
            setLoadingAcao(false);
        }
    };

    const removerItem = async (itemId) => {
        setModalConfirmacao({
            id: itemId,
            acao: 'remover'
        });
    };

    const confirmarRemocao = async () => {
        if (!modalConfirmacao) return;
        setLoadingAcao(true);
        try {
            await comandasService.delete(`/comandas/itens/${modalConfirmacao.id}`);
            await carregarItensComanda(comandaAtual.id);
            await carregarComandas();
            toast.success('Item removido com sucesso');
        } catch (error) {
            console.error('Erro ao remover item', error);
            toast.error('Erro ao remover item');
        } finally {
            setLoadingAcao(false);
            setModalConfirmacao(null);
        }
    };

    const marcarEntregue = async (itemId) => {
        setLoadingAcao(true);
        try {
            await pedidosService.put(`/pedidos/${itemId}/status`, { status: 'entregue' });
            
            setStatusPedidos(prev => 
                prev.map(s => 
                    s.id === itemId 
                        ? { ...s, status: 'entregue', alerta_ativo: 0 } 
                        : s
                )
            );
            
            toast.success('Pedido marcado como entregue!');
        } catch (error) {
            console.error('Erro ao marcar entregue', error);
            toast.error('Erro ao marcar entregue');
        } finally {
            setLoadingAcao(false);
        }
    };

    const fecharComanda = async () => {
        if (bloqueioFechamento) return;
        setModalFecharComanda(true);
    };

    const confirmarFecharComanda = async () => {
        if (bloqueioFechamento) return;
        setLoadingAcao(true);
        try {
            await comandasService.put(`/comandas/${comandaAtual.id}/fechar`);
            desselecionar();
            await carregarComandas();
            toast.success('Comanda fechada com sucesso!');
        } catch (error) {
            console.error('Erro ao fechar comanda', error);
            toast.error(error.response?.data?.mensagem || 'Erro ao fechar comanda');
        } finally {
            setLoadingAcao(false);
            setModalFecharComanda(false);
        }
    };

    const comandasFiltradas = comandas.filter(c => (`${c.numero_mesa} ${c.nome_cliente || ''}`).toLowerCase().includes(buscaMesa.toLowerCase()) && (filtro === 'todas' || Number(c[filtro]) > 0)).sort((a,b) => Number(Number(b.alertas)>0) - Number(Number(a.alertas)>0) || Number(b.prontos > 0) - Number(a.prontos > 0) || new Date(a.created_at) - new Date(b.created_at));
    const produtosFiltrados = produtos.filter(p => (!categoria || p.categoria === categoria) && (
        correspondeBusca(p.nome, busca) ||
        (p.categoria && correspondeBusca(p.categoria, busca))
    ));

    const produtosPaginados = paginarLista(produtosFiltrados, paginaProdutos, itensPorPagina);

    const totalPaginas = Math.ceil(produtosFiltrados.length / itensPorPagina);

    const resumoComanda = comandas.find(c => c.id === comandaAtual?.id);
    const bloqueioFechamento = selecionados.length > 0 || !resumoComanda || Number(resumoComanda.pendentes_entrega) !== 0 || itensComanda.some(item => (statusPedidos.find(s => s.id === item.id)?.status || item.status) !== 'entregue');

    const totalComanda = itensComanda.reduce((sum, item) => sum + (item.quantidade * item.preco_unitario), 0);

    const getStatusConfig = (status) => {
        const configs = {
            'pendente': { 
                label: 'Pendente', 
                cor: '#ffc107', 
                icon: FiClock 
            },
            'preparo': { 
                label: 'Preparo', 
                cor: '#17a2b8', 
                icon: FiCoffee 
            },
            'pronto': { 
                label: 'Pronto', 
                cor: '#28a745', 
                icon: FiCheckCircle 
            },
            'entregue': { 
                label: 'Entregue', 
                cor: '#6c757d', 
                icon: FiCheckCircle 
            }
        };
        return configs[status] || { 
            label: status, 
            cor: '#6c757d', 
            icon: FiAlertCircle 
        };
    };

    const PaginacaoProdutos = () => {
        if (totalPaginas <= 1) return null;
        return (
            <Pagination className="pagination pagination-produtos">
                <Button
                    className="btn btn-secondary"
                    onClick={() => setPaginaProdutos(p => Math.max(1, p - 1))}
                    disabled={paginaProdutos <= 1}
                >
                    <FiChevronLeft size={16} />
                </Button>
                <span>Página {paginaProdutos} de {totalPaginas}</span>
                <Button
                    className="btn btn-secondary"
                    onClick={() => setPaginaProdutos(p => Math.min(totalPaginas, p + 1))}
                    disabled={paginaProdutos >= totalPaginas}
                >
                    <FiChevronRight size={16} />
                </Button>
            </Pagination>
        );
    };

    if (loadingInicial) {
        return (
            <div className="skeleton-container">
                <PageHeader className="page-header">
                    <div>
                        <h1>Mesas e Comandas</h1>
                        <p className="text-muted">Gerencie comandas e pedidos</p>
                    </div>
                </PageHeader>
                <div className="atendente-grid">
                    <Card className="card">
                        <Skeleton height={60}/>
                        <SkeletonFilters/>
                        <div className="imp-sk-stack"><SkeletonCard kind="detail"/><SkeletonCard kind="detail"/></div>
                    </Card>
                    <Card className="card">
                        <div className="imp-sk-stack"><SkeletonCard kind="detail"/><SkeletonTable columns={4} rows={4}/></div>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <>

            <PageHeader className="page-header">
                <div>
                    <h1>Mesas e Comandas</h1>
                    <p className="text-muted">Gerencie comandas e pedidos</p>
                </div>
            </PageHeader>

            <div className="op-resumo">{[['todas','Abertas',comandas.length],['preparo','Em preparo',comandas.filter(c => Number(c.preparo)>0).length],['prontos','Prontas para entrega',comandas.filter(c => Number(c.prontos)>0).length]].map(([id,label,total]) => <button key={id} className={filtro===id?'active':''} onClick={() => setFiltro(id)}><strong>{total}</strong><span>{label}</span></button>)}</div>
            <div className="atendente-grid op-atendente">
                <Card className="card comandas-list">
                    <h2>
                        <FiClipboard size={20} />
                        Comandas Abertas
                    </h2>
                    <div className="comanda-form">
                        <div className="comanda-inputs">
                            <input
                                type="number"
                                min="1"
                                step="1"
                                placeholder="Número"
                                value={numeroMesa}
                                onChange={(e) => setNumeroMesa(e.target.value)}
                            />
                            <input
                                type="text"
                                placeholder="Nome"
                                value={nomeCliente}
                                onChange={(e) => setNomeCliente(e.target.value)}
                            />
                            <Button 
                                className="btn btn-success" 
                                onClick={criarComanda} 
                                disabled={loadingAcao || !Number.isSafeInteger(Number(numeroMesa)) || Number(numeroMesa) <= 0 || !nomeCliente.trim()}
                            >
                                <FiPlus size={16} />
                                Adicionar
                            </Button>
                        </div>
                    </div>

                    <input className="op-busca" placeholder="Buscar mesa ou cliente" value={buscaMesa} onChange={e => setBuscaMesa(e.target.value)} />
                    {comandasFiltradas.length === 0 ? (
                        <p className="text-muted">Nenhuma comanda aberta</p>
                    ) : (
                        comandasFiltradas.map(comanda => (
                            <div
                                key={comanda.id}
                                className={`comanda-item ${comandaAtual?.id === comanda.id ? 'active' : ''} ${Number(comanda.alertas)>0 ? 'op-alerta' : Number(comanda.prontos)>0 ? 'op-pronto' : ''}`}
                                onClick={async () => {
                                    if (!podeTrocar()) return;
                                    if (atualId.current === comanda.id) { desselecionar(); return; }
                                    limparSelecao();
                                    atualId.current = comanda.id;
                                    setItensComanda([]); setStatusPedidos([]);
                                    setComandaAtual(comanda);
                                    setMostrarProdutos(true);
                                    setPaginaProdutos(1);
                                    await carregarItensComanda(comanda.id);
                                    await carregarStatusPedidos(comanda.id);
                                }}
                            >
                                <div>
                                    <strong>Mesa {comanda.numero_mesa}</strong>
                                    {comanda.nome_cliente && <span> - {comanda.nome_cliente}</span>}
                                    {Number(comanda.alertas)>0 && <FiAlertCircle className="op-alerta-icone" aria-label="Alerta ativo" />}
                                    <small className="op-meta">Aberta por {comanda.aberto_por_nome || 'Não registrado'}</small><small className="op-meta">{Number(comanda.itens || 0)} itens · {formatarTempo(comanda.created_at)}</small>
                                    {Number(comanda.alertas)>0 && <small className="op-alerta-label">{comanda.alertas} pedido(s) com alerta</small>}
                                    {Number(comanda.prontos)>0 && <small className="op-pronto-label">{comanda.prontos} pronto(s) para entrega</small>}
                                </div>
                                <span className="comanda-total">
                                    R$ {parseFloat(comanda.total).toFixed(2)}
                                </span>
                            </div>
                        ))
                    )}
                </Card>

                <Card className="card comanda-detalhes">
                    {!mostrarProdutos ? (
                        <EmptyState className="empty-state">
                            <FiClipboard size={48} />
                            <h3>Selecione uma comanda</h3>
                            <p className="text-muted">ou crie uma nova para começar</p>
                        </EmptyState>
                    ) : (
                        <>
                            <div className="comanda-header">
                                <div className="ca-identidade"><small>Comanda aberta</small><h2>Mesa {comandaAtual?.numero_mesa}</h2><span>{comandaAtual?.nome_cliente}</span></div>
                                <Button 
                                    className="btn btn-danger" 
                                    onClick={fecharComanda} 
                                    disabled={loadingAcao || bloqueioFechamento}
                                >
                                    <FiX size={16} />
                                    Fechar Comanda
                                </Button>
                            </div>
                            
                            {bloqueioFechamento && <p className="ca-aviso"><FiAlertCircle size={14} /> Aguarde a entrega de todos os pedidos para fechar a comanda.</p>}
                            <section className="ca-catalogo">
                            <div className="ca-titulo"><h3>Adicionar produtos</h3><Button className={`btn btn-secondary ca-multipla ${multipla ? 'active' : ''}`} aria-pressed={multipla} disabled={loadingAcao} onClick={() => { if (multipla) { if (!selecionados.length || window.confirm('Descartar os produtos selecionados?')) limparSelecao(); } else setMultipla(true); }}><FiCheckSquare size={16}/> Seleção múltipla</Button></div>
                            <div className="ca-filtros">
                            <SearchBox className="search-box">
                                <FiSearch size={20} className="search-icon" />
                                <input
                                    type="text"
                                    placeholder="Buscar produto..."
                                    value={busca}
                                    onChange={(e) => {
                                        setBusca(e.target.value);
                                        setPaginaProdutos(1);
                                    }}
                                />
                            </SearchBox>

                            <select className="op-categoria" aria-label="Categoria" value={categoria} onChange={e => {setCategoria(e.target.value);setPaginaProdutos(1);}}><option value="">Todas as categorias</option>{[...new Set(produtos.map(p => p.categoria).filter(Boolean))].sort().map(c => <option key={c}>{c}</option>)}</select>
                            </div>
                            <div className="produtos-grid">
                                {produtosPaginados.map(produto => (
                                    <Button
                                        key={produto.id}
                                        className={`btn produto-btn ${multipla && selecionados.some(p => p.id === produto.id) ? "ca-selecionado" : ""}`}
                                        aria-pressed={multipla ? selecionados.some(p => p.id === produto.id) : undefined}
                                        onClick={() => multipla ? alternarProduto(produto) : abrirModal(produto)}
                                        disabled={loadingAcao}
                                    >
                                        {multipla && <span className="ca-marca">{selecionados.some(p => p.id === produto.id) ? <FiCheckSquare/> : <FiSquare/>}</span>}
                                        <span className="produto-btn-nome">{produto.nome}</span>
                                        <span className="produto-btn-preco">
                                            R$ {parseFloat(produto.preco_venda).toFixed(2)}
                                        </span>
                                    </Button>
                                ))}
                            </div>

                            <PaginacaoProdutos />
                            {multipla && <div className="ca-selecao"><strong>{selecionados.length} produto(s) selecionado(s)</strong><div><Button className="btn btn-secondary" disabled={!selecionados.length || loadingAcao} onClick={() => setSelecionados([])}>Limpar</Button><Button className="btn btn-success" disabled={!selecionados.length || loadingAcao} onClick={() => setRevisao(true)}>Continuar <FiArrowRight size={16}/></Button></div></div>}

                            {produtosFiltrados.length === 0 && (
                                <p className="text-muted produtos-vazio">
                                    Nenhum produto encontrado
                                </p>
                            )}

                            </section>
                            <section className="ca-itens">
                            <div className="ca-titulo"><h3>Itens da comanda</h3><span>{itensComanda.length} registros</span></div>
                            {itensComanda.length === 0 ? (
                                <p className="text-muted">Nenhum item adicionado</p>
                            ) : (
                                <DataTable className="table-responsive ca-tabela">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Produto</th>
                                                <th>Qtd</th>
                                                <th>Preço</th>
                                                <th>Total</th>
                                                <th>Status</th>
                                                <th>Obs</th>
                                                <th>Ações</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {itensComanda.map(item => {
                                                const statusPedido = statusPedidos.find(s => s.id === item.id);
                                                const statusAtual = statusPedido?.status || item.status || 'pendente';
                                                const alertaAtivo = statusAtual !== 'entregue' && Number(statusPedido?.alerta_ativo ?? item.alerta_ativo) === 1;
                                                const statusConfig = getStatusConfig(statusAtual);
                                                const StatusIcon = statusConfig.icon;
                                                
                                                return (
                                                    <tr key={item.id} className={alertaAtivo ? "op-pedido-alerta" : ""}>
                                                        <td data-label="Produto">{item.produto_nome}<small className="op-meta">Adicionado por {item.criado_por_nome || 'Não registrado'}</small></td>
                                                        <td data-label="Quantidade">{item.quantidade}</td>
                                                        <td data-label="Preço unitário">R$ {parseFloat(item.preco_unitario).toFixed(2)}</td>
                                                        <td data-label="Subtotal">R$ {(item.quantidade * item.preco_unitario).toFixed(2)}</td>
                                                        <td data-label="Status">
                                                            <span className="status-badge" style={{ color: statusConfig.cor }}>
                                                                <StatusIcon size={14} />
                                                                {statusConfig.label}
                                                                {alertaAtivo && <FiAlertCircle className="op-alerta-icone" aria-label="Pedido com alerta" title="Pedido com alerta" />}
                                                            </span>{statusAtual !== 'pendente' && <small className="op-meta">{statusPedido?.[`${statusAtual}_por_nome`] || item[`${statusAtual}_por_nome`] || 'Não registrado'}</small>}
                                                        </td>
                                                        <td data-label="Observação">{item.observacao || '-'}</td>
                                                        <td data-label="Ações">
                                                            <div className="acoes-comanda">
                                                                {statusAtual === 'pronto' && (
                                                                    <IconButton 
                                                                        className="btn-icon btn-success" 
                                                                        onClick={() => marcarEntregue(item.id)}
                                                                        disabled={loadingAcao}
                                                                        title="Marcar como entregue"
                                                                    >
                                                                        <FiCheckCircle size={14} />
                                                                    </IconButton>
                                                                )}
                                                                <IconButton 
                                                                    className="btn-icon btn-delete" 
                                                                    onClick={() => removerItem(item.id)}
                                                                    disabled={loadingAcao}
                                                                    title="Remover"
                                                                >
                                                                    <FiTrash2 size={16} />
                                                                </IconButton>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </DataTable>
                            )}

                            </section>
                            <div className="comanda-total-footer">
                                <span>Total da comanda</span>
                                <strong>{totalComanda.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</strong>
                            </div>
                        </>
                    )}
                </Card>
            </div>

            {revisao && <AdicionarItensModal itens={selecionados} setItens={setSelecionados} loading={loadingAcao} fechar={() => setRevisao(false)} confirmar={confirmarMultiplos}/> }
            {modalAberto && produtoSelecionado && (
                <AdicionarItemModal confirmarAdicionarItem={confirmarAdicionarItem} fecharModal={fecharModal} loadingAcao={loadingAcao} observacao={observacao} produtoSelecionado={produtoSelecionado} quantidade={quantidade} setObservacao={setObservacao} setQuantidade={setQuantidade} />
            )}

            {modalConfirmacao && (
                <RemoverItemModal confirmarRemocao={confirmarRemocao} loadingAcao={loadingAcao} setModalConfirmacao={setModalConfirmacao} />
            )}

            {modalFecharComanda && comandaAtual && (
                <FecharComandaModal comandaAtual={comandaAtual} confirmarFecharComanda={confirmarFecharComanda} loadingAcao={loadingAcao || bloqueioFechamento} setModalFecharComanda={setModalFecharComanda} totalComanda={totalComanda} />
            )}
        </>
    );
}

export default Atendente;
