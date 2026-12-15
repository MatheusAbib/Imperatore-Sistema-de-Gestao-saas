import { correspondeBusca } from '../../utils/busca';
import { Skeleton, SkeletonCard, SkeletonFilters } from '../ui/Skeleton';
import { produtosService } from '../../services/dominios';
import IngredientesProdutoModal from '../modals/Cardapio/IngredientesProdutoModal';
import { Badge, Button, Card, EmptyState, FilterGroup, PageHeader, SearchBox } from '../ui';
import React, { useState, useEffect } from 'react';
import { FiSearch, FiCoffee, FiList, FiGrid, FiTag, FiDollarSign, FiX, FiInfo } from 'react-icons/fi';

const formatarPreco = valor => Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

function Cardapio() {
    const [produtos, setProdutos] = useState([]);
    const [busca, setBusca] = useState('');
    const [categoriaSelecionada, setCategoriaSelecionada] = useState('');
    const [categorias, setCategorias] = useState([]);
    const [visualizacao, setVisualizacao] = useState('grid');
    const [loading, setLoading] = useState(true);
    const [modalAberto, setModalAberto] = useState(false);
    const [produtoSelecionado, setProdutoSelecionado] = useState(null);
    const [ingredientes, setIngredientes] = useState([]);
    const [carregandoIngredientes, setCarregandoIngredientes] = useState(false);

    useEffect(() => {
        carregarProdutos();
    }, []);

    const carregarProdutos = async () => {
        setLoading(true);
        try {
            const response = await produtosService.get('/produtos');
            setProdutos(response.data);
            const cats = [...new Set(response.data.map(p => p.categoria).filter(c => c))];
            setCategorias(cats);
        } catch (error) {
            console.error('Erro ao carregar produtos', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLimparBusca = () => {
        setBusca('');
    };

    const abrirModalIngredientes = async (produto) => {
        setProdutoSelecionado(produto);
        setModalAberto(true);
        setCarregandoIngredientes(true);
        
        try {
            const response = await produtosService.get(`/produtos/${produto.id}/ingredientes`);
            setIngredientes(response.data);
        } catch (error) {
            console.error('Erro ao carregar ingredientes', error);
            setIngredientes([]);
        } finally {
            setCarregandoIngredientes(false);
        }
    };

    const fecharModal = () => {
        setModalAberto(false);
        setProdutoSelecionado(null);
        setIngredientes([]);
    };

    const produtosFiltrados = produtos.filter(p => {
        const matchNome = correspondeBusca(p.nome, busca);
        const matchCategoria = categoriaSelecionada ? p.categoria === categoriaSelecionada : true;
        return matchNome && matchCategoria;
    });

    const getIcon = (produto) => {
        if (produto.categoria === 'Lanche') return <FiCoffee size={28} />;
        if (produto.categoria === 'Bebida') return <FiDollarSign size={28} />;
        if (produto.categoria === 'Sobremesa') return <FiTag size={28} />;
        return <FiList size={28} />;
    };

    if (loading) {
        return (
            <div className="skeleton-container menu-page">
                <PageHeader className="page-header">
                    <div>
                        <h1>Cardápio</h1>
                        <p className="text-muted">Consulte produtos e preços do estabelecimento</p>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                        <Skeleton height={40} width={40}/>
                        <Skeleton height={40} width={40}/>
                    </div>
                </PageHeader>
                <SkeletonFilters/>
                <SkeletonFilters/>
                <Card className="card">
                    <div className="skeleton-container">
                        <Skeleton height={30}/>
                        <div className="cardapio-grid">
                            <SkeletonCard kind="detail"/>
                            <SkeletonCard kind="detail"/>
                            <SkeletonCard kind="detail"/>
                            <SkeletonCard kind="detail"/>
                            <SkeletonCard kind="detail"/>
                            <SkeletonCard kind="detail"/>
                        </div>
                    </div>
                </Card>
            </div>
        );
    }

    return (
        <>
            <div className="page-content menu-page">
                <PageHeader className="page-header">
                    <div>
                        <h1>Cardápio</h1>
                        <p className="text-muted">Consulte produtos e preços do estabelecimento</p>
                    </div>
                    <div className="view-toggle menu-view" role="group" aria-label="Visualização do cardápio">
                        <button 
                            type="button" className="menu-view-button" aria-pressed={visualizacao === 'grid'} aria-label="Grade" title="Grade"
                            onClick={() => setVisualizacao('grid')}
                        >
                            <FiGrid size={18} />
                        </button>
                        <button 
                            type="button" className="menu-view-button" aria-pressed={visualizacao === 'list'} aria-label="Lista" title="Lista"
                            onClick={() => setVisualizacao('list')}
                        >
                            <FiList size={18} />
                        </button>
                    </div>
                </PageHeader>

                <SearchBox className="search-box">
                    <FiSearch size={20} className="search-icon" />
                    <input
                        type="text"
                        placeholder="Buscar produto..."
                        value={busca}
                        onChange={(e) => setBusca(e.target.value)}
                    />
                    {busca && (
                        <button 
                            className="search-clear"
                            onClick={handleLimparBusca}
                            title="Limpar busca"
                        >
                            <FiX size={18} />
                        </button>
                    )}
                </SearchBox>

                {categorias.length > 0 && (
                    <FilterGroup className="filter-group">
                        <button
                            className={categoriaSelecionada === '' ? 'btn btn-primary' : 'btn btn-secondary'}
                            onClick={() => setCategoriaSelecionada('')}
                        >
                            Todos
                        </button>
                        {categorias.map(cat => (
                            <button
                                key={cat}
                                className={categoriaSelecionada === cat ? 'btn btn-primary' : 'btn btn-secondary'}
                                onClick={() => setCategoriaSelecionada(cat)}
                            >
                                {cat}
                            </button>
                        ))}
                    </FilterGroup>
                )}

                <Card className="card">
                    <div className="cardapio-header">
                        <span className="produtos-count">{produtosFiltrados.length} produtos encontrados</span>
                    </div>

                    {visualizacao === 'grid' ? (
                        <div className="cardapio-grid">
                            {produtosFiltrados.map(produto => (
                                <div key={produto.id} className="cardapio-item" onClick={() => abrirModalIngredientes(produto)}>
                                    <div className="menu-product-heading">
                                        {produto.categoria && <Badge className="badge">{produto.categoria}</Badge>}
                                        <h3>{produto.nome}{Number(produto.disponivel_venda)===0 && <small className="imp-off">Indisponível</small>}</h3>
                                    </div>
                                    <div className="menu-product-actions">
                                        <p className="cardapio-preco">{formatarPreco(produto.preco_venda)}</p>
                                        <Button className="btn menu-ingredients" onClick={event => { event.stopPropagation(); abrirModalIngredientes(produto); }}>
                                            <FiInfo size={15} /> Ingredientes
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="cardapio-list">
                            {produtosFiltrados.map(produto => (
                                <div key={produto.id} className="cardapio-list-item" onClick={() => abrirModalIngredientes(produto)}>
                                    <div className="cardapio-list-info">
                                        <span className="cardapio-list-icon">{getIcon(produto)}</span>
                                        <div>
                                            <h4>{produto.nome}{Number(produto.disponivel_venda)===0 && <small className="imp-off">Indisponível</small>}</h4>
                                            {produto.categoria && (
                                                <Badge className="badge">{produto.categoria}</Badge>
                                            )}
                                        </div>
                                    </div>
                                    <div className="menu-list-actions">
                                        <p className="cardapio-list-preco">
                                            {formatarPreco(produto.preco_venda)}
                                        </p>
                                        <Button
                                            className="btn menu-ingredients"
                                            onClick={() => abrirModalIngredientes(produto)}
                                        >
                                            <FiInfo size={16} />
                                            Ingredientes
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {produtosFiltrados.length === 0 && (
                        <EmptyState className="empty-state">
                            <FiSearch size={48} />
                            <h3>Nenhum produto encontrado</h3>
                            <p className="text-muted">Tente ajustar sua busca ou categoria</p>
                        </EmptyState>
                    )}
                </Card>
            </div>

            {modalAberto && (
                <IngredientesProdutoModal carregandoIngredientes={carregandoIngredientes} fecharModal={fecharModal} ingredientes={ingredientes} produtoSelecionado={produtoSelecionado} />
            )}
        </>
    );
}

export default Cardapio;
