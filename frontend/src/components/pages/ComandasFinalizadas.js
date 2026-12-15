import { correspondeBusca } from '../../utils/busca';
import '../../assets/css/DetalhesRegistros.css';
import { SkeletonTable, SkeletonFilters } from '../ui/Skeleton';
import { comandasService } from '../../services/dominios';
import DetalhesComandaModal from '../modals/ComandasFinalizadas/DetalhesComandaModal';
import { Badge, Button, Card, DataTable, IconButton, PageHeader, SearchBox } from '../ui';
import React, { useState, useEffect } from 'react';
import { FiClipboard, FiSearch, FiX, FiRefreshCw, FiEye } from 'react-icons/fi';
import { toast } from 'react-toastify';

function ComandasFinalizadas() {
    const [comandas, setComandas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busca, setBusca] = useState('');
    const [atualizando, setAtualizando] = useState(false);
    const [modalAberto, setModalAberto] = useState(false);
    const [detalhes, setDetalhes] = useState(null);
    const [carregandoDetalhes, setCarregandoDetalhes] = useState(false);

    useEffect(() => {
        carregarComandas();
        const interval = setInterval(carregarComandas, 30000);
        return () => clearInterval(interval);
    }, []);

    const carregarComandas = async () => {
        setAtualizando(true);
        try {
            const response = await comandasService.get('/comandas/finalizadas');
            setComandas(response.data);
        } catch (error) {
            console.error('Erro ao carregar comandas finalizadas', error);
            toast.error('Erro ao carregar comandas');
        } finally {
            setLoading(false);
            setAtualizando(false);
        }
    };

    const verDetalhes = async (comandaId) => {
        setCarregandoDetalhes(true);
        setModalAberto(true);
        try {
            const response = await comandasService.get(`/comandas/finalizadas/${comandaId}/detalhes`);
            setDetalhes(response.data);
        } catch (error) {
            console.error('Erro ao carregar detalhes', error);
            toast.error('Erro ao carregar detalhes da comanda');
            setModalAberto(false);
        } finally {
            setCarregandoDetalhes(false);
        }
    };

    const fecharModal = () => {
        setModalAberto(false);
        setDetalhes(null);
    };

    const comandasFiltradas = comandas.filter(c =>
        c.numero_mesa.toString().includes(busca) ||
        (c.nome_cliente && correspondeBusca(c.nome_cliente, busca))
    );

    const formatarData = (data) => {
        return new Date(data).toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

if (loading) {
    return (
        <div className="skeleton-container">
            <PageHeader className="page-header">
                <div>
                    <h1>Comandas Finalizadas</h1>
                    <p className="text-muted">Histórico de comandas já fechadas</p>
                </div>
            </PageHeader>
            <Card className="card">
                <div className="skeleton-container">
                    <SkeletonFilters/>
                    <SkeletonTable/>
                </div>
            </Card>
        </div>
    );
}

    return (
        <>

            <PageHeader className="page-header">
                <div>
                    <h1>Comandas Finalizadas</h1>
                    <p className="text-muted">Histórico de comandas já fechadas</p>
                </div>
                <Button 
                    className="btn btn-secondary" 
                    onClick={carregarComandas}
                    disabled={atualizando}
                    style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                >
                    <FiRefreshCw size={16} className={atualizando ? 'spinning' : ''} />
                    {atualizando ? 'Atualizando...' : 'Atualizar'}
                </Button>
            </PageHeader>

            <Card className="card">
                <SearchBox className="search-box">
                    <FiSearch size={20} className="search-icon" />
                    <input
                        type="text"
                        placeholder="Buscar por mesa ou cliente..."
                        value={busca}
                        onChange={(e) => setBusca(e.target.value)}
                    />
                    {busca && (
                        <button className="search-clear" onClick={() => setBusca('')}>
                            <FiX size={18} />
                        </button>
                    )}
                </SearchBox>

                <DataTable className="table-responsive">
                    <table>
                        <thead>
                            <tr>
                                <th>Mesa</th>
                                <th>Cliente</th>
                                <th>Itens</th>
                                <th>Total</th>
                                <th>Fechada em</th>
                                <th>Status</th>
                                <th className="text-center">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {comandasFiltradas.map((comanda) => (
                                <tr key={comanda.id} className="imp-detail-row" onClick={() => verDetalhes(comanda.id)}>
                                    <td>
                                        <strong>Mesa {comanda.numero_mesa}</strong>
                                    </td>
                                    <td>{comanda.nome_cliente || '-'}</td>
                                    <td>{comanda.total_itens || 0}</td>
                                    <td style={{ fontWeight: 'bold', color: 'var(--primary)' }}>
                                        R$ {parseFloat(comanda.valor_total || comanda.total || 0).toFixed(2)}
                                    </td>
                                    <td>{formatarData(comanda.updated_at)}</td>
                                    <td>
                                        <Badge className="badge" style={{ backgroundColor: '#6c757d', color: 'white' }}>
                                            Fechada
                                        </Badge>
                                    </td>
                                    <td className="text-center">
                                        <IconButton className="btn-icon imp-detail-eye" title="Ver detalhes" onClick={event => { event.stopPropagation(); verDetalhes(comanda.id); }}><FiEye size={18}/></IconButton>
                                    </td>
                                </tr>
                            ))}
                            {comandasFiltradas.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="text-center text-muted">
                                        <FiClipboard size={32} />
                                        <p>Nenhuma comanda finalizada encontrada</p>
                                        <span>As comandas fechadas aparecerão aqui</span>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </DataTable>

                <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-muted)' }}>
                    {comandasFiltradas.length} comanda(s) finalizada(s)
                </div>
            </Card>

            {modalAberto && (
                <DetalhesComandaModal carregandoDetalhes={carregandoDetalhes} detalhes={detalhes} fecharModal={fecharModal} formatarData={formatarData} />
            )}
        </>
    );
}

export default ComandasFinalizadas;
