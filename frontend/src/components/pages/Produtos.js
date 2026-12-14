import '../../assets/css/DetalhesRegistros.css';
import { SkeletonTable, SkeletonFilters } from '../ui/Skeleton';
import { produtosService, ingredientesService } from '../../services/dominios';
import { formatarDecimal } from '../../utils/formatacao';
import FormularioProdutoModal from '../modals/Produtos/FormularioProdutoModal';
import ExcluirProdutoModal from '../modals/Produtos/ExcluirProdutoModal';
import FichaTecnicaModal from '../modals/Produtos/FichaTecnicaModal';
import RemoverIngredienteModal from '../modals/Produtos/RemoverIngredienteModal';
import { Badge, Button, Card, DataTable, IconButton, PageHeader, SearchBox } from '../ui';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { FiEye, FiPlus, FiPackage, FiTag, FiSearch, FiX, FiShoppingBag, FiCoffee } from 'react-icons/fi';
import '../../assets/css/Produtos.css';
import { toast } from 'react-toastify';

function Produtos({ produtoInicial }) {
    const aberturaInicial = useRef(false);
    const [produtos, setProdutos] = useState([]);
    const [ingredientes, setIngredientes] = useState([]);
    const [nome, setNome] = useState('');
    const [precoVenda, setPrecoVenda] = useState('');
    const [categoria, setCategoria] = useState('');
    const [editandoId, setEditandoId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [modalEdicao, setModalEdicao] = useState(false);
    const [ingredienteId, setIngredienteId] = useState('');
    const [quantidade, setQuantidade] = useState('');
    const [busca, setBusca] = useState('');
    const [filtroCategoria, setFiltroCategoria] = useState('');
    const [ingredientesProduto, setIngredientesProduto] = useState([]);
    const [modalConfirmacao, setModalConfirmacao] = useState(null);
    const [modalIngrediente, setModalIngrediente] = useState(null);
    const [abaInicial, setAbaInicial] = useState("geral");
    const [categoriasExistentes, setCategoriasExistentes] = useState([]);
    const [modalRemoverIngrediente, setModalRemoverIngrediente] = useState(null);











    const carregarIngredientesDoProduto = useCallback(async (produtoId) => {
        try {
            const response = await produtosService.get(`/produtos/${produtoId}/ingredientes`);
            setIngredientesProduto(response.data);
        } catch (error) {
            console.error('Erro ao carregar ingredientes do produto', error);
        }
    }, []);

    const carregarProdutos = useCallback(async () => {
        setLoading(true);
        try {
            const response = await produtosService.get('/produtos');
            setProdutos(response.data);
            if (produtoInicial != null && !aberturaInicial.current) {
                aberturaInicial.current = true;
                const produto = response.data.find(p => String(p.id) === String(produtoInicial));
                if (produto) { setAbaInicial("ficha"); setModalIngrediente(produto); await carregarIngredientesDoProduto(produto.id); }
                else toast.warning("Produto não encontrado");
            }
        } catch (error) {
            console.error('Erro ao carregar produtos', error);
        } finally {
            setLoading(false);
        }
    }, [produtoInicial, carregarIngredientesDoProduto]);

    const carregarIngredientes = useCallback(async () => {
        try {
            const response = await ingredientesService.get('/ingredientes');
            setIngredientes(response.data);
        } catch (error) {
            console.error('Erro ao carregar ingredientes', error);
        }
    }, []);

    const carregarCategorias = useCallback(async () => {
        try {
            const response = await produtosService.get('/produtos');
            const categorias = [...new Set(response.data.map(p => p.categoria).filter(c => c))];
            setCategoriasExistentes(categorias);
        } catch (error) {
            console.error('Erro ao carregar categorias', error);
        }
    }, []);

useEffect(() => {
    carregarProdutos();
    carregarIngredientes();
    carregarCategorias();

    const handleReload = () => {
        carregarProdutos();
        carregarIngredientes();
        carregarCategorias();
    };

    window.addEventListener('reloadData', handleReload);
    return () => window.removeEventListener('reloadData', handleReload);
}, [carregarProdutos, carregarIngredientes, carregarCategorias]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!nome || !precoVenda) {
            toast.warning('Preencha nome e preço de venda');
            return;
        }

        setLoading(true);
        try {
            if (editandoId) {
                await produtosService.put(`/produtos/${editandoId}`, {
                    nome,
                    preco_venda: parseFloat(precoVenda),
                    categoria
                });
                setModalIngrediente(anterior => anterior?.id === editandoId ? { ...anterior, nome, preco_venda: parseFloat(precoVenda), categoria } : anterior);
                toast.success('Produto atualizado com sucesso');
            } else {
                await produtosService.post('/produtos', {
                    nome,
                    preco_venda: parseFloat(precoVenda),
                    categoria
                });
                toast.success('Produto criado com sucesso');
            }
            setNome('');
            setPrecoVenda('');
            setCategoria('');
            setEditandoId(null);
            setModalEdicao(false);
            carregarProdutos();
            carregarCategorias();
        } catch (error) {
            console.error('Erro ao salvar', error);
            toast.error('Erro ao salvar produto');
        } finally {
            setLoading(false);
        }
    };

    const abrirModalEdicao = (produto = null) => {
        if (produto) {
            setNome(produto.nome);
            setPrecoVenda(produto.preco_venda);
            setCategoria(produto.categoria || '');
            setEditandoId(produto.id);
        } else {
            setNome('');
            setPrecoVenda('');
            setCategoria('');
            setEditandoId(null);
        }
        setModalEdicao(true);
    };

    const fecharModalEdicao = () => {
        setModalEdicao(false);
        setNome('');
        setPrecoVenda('');
        setCategoria('');
        setEditandoId(null);
    };

    const handleDelete = async (id) => {
        const produto = produtos.find(p => p.id === id);
        setModalConfirmacao({
            id,
            nome: produto?.nome
        });
    };

    const confirmarExclusao = async () => {
        if (!modalConfirmacao) return;
        try {
            await produtosService.delete(`/produtos/${modalConfirmacao.id}`);
            carregarProdutos();
            carregarCategorias();
            fecharModalIngrediente();
            toast.success('Produto excluído com sucesso');
        } catch (error) {
            console.error('Erro ao deletar', error);
            toast.error('Erro ao excluir produto');
        } finally {
            setModalConfirmacao(null);
        }
    };

    const abrirModalIngrediente = async (produto) => {
        setAbaInicial("geral");
        setModalIngrediente(produto);
        await carregarIngredientesDoProduto(produto.id);
    };

    const fecharModalIngrediente = () => {
        setModalIngrediente(null);
        setIngredienteId('');
        setQuantidade('');
        setIngredientesProduto([]);
    };

    const handleAdicionarIngrediente = async () => {
        if (!ingredienteId || !quantidade) {
            toast.warning('Selecione um ingrediente e informe a quantidade');
            return;
        }

        try {
            await produtosService.post(`/produtos/${modalIngrediente.id}/ingredientes`, {
                ingrediente_id: parseInt(ingredienteId),
                quantidade: parseFloat(quantidade)
            });
            setIngredienteId('');
            setQuantidade('');
            carregarIngredientesDoProduto(modalIngrediente.id);
            carregarProdutos();
            toast.success('Ingrediente adicionado com sucesso');
        } catch (error) {
            console.error('Erro ao adicionar ingrediente', error);
            toast.error('Erro ao adicionar ingrediente');
        }
    };

    const handleLimparBusca = () => {
        setBusca('');
    };

    const handleRemoverIngrediente = (ingredienteId) => {
        const ingrediente = ingredientesProduto.find(ing => ing.id === ingredienteId);
        setModalRemoverIngrediente({
            ingredienteId,
            nome: ingrediente?.nome,
            produtoNome: modalIngrediente?.nome
        });
    };

    const confirmarRemocaoIngrediente = async () => {
        if (!modalRemoverIngrediente) return;
        try {
            await produtosService.delete(`/produtos/${modalIngrediente.id}/ingredientes/${modalRemoverIngrediente.ingredienteId}`);
            carregarIngredientesDoProduto(modalIngrediente.id);
            carregarProdutos();
            toast.success('Ingrediente removido com sucesso');
        } catch (error) {
            console.error('Erro ao remover ingrediente', error);
            toast.error('Erro ao remover ingrediente');
        } finally {
            setModalRemoverIngrediente(null);
        }
    };

    const getMargemClass = (margem) => {
        if (margem >= 60) return 'margem-alta';
        if (margem >= 40) return 'margem-media';
        return 'margem-baixa';
    };

    const produtosFiltrados = produtos.filter(produto =>
        (!filtroCategoria || (produto.categoria || "") === filtroCategoria) && (produto.nome.toLowerCase().includes(busca.toLowerCase()) ||
        (produto.categoria && produto.categoria.toLowerCase().includes(busca.toLowerCase())))
    );

    const ingredientesDisponiveis = ingredientes.filter(ing => 
        !ingredientesProduto.some(ip => ip.id === ing.id)
    );

    const getIcon = (produto) => {
        if (produto.categoria === 'Lanche') return <FiShoppingBag size={18} />;
        if (produto.categoria === 'Bebida') return <FiCoffee size={18} />;
        if (produto.categoria === 'Sobremesa') return <FiTag size={18} />;
        return <FiPackage size={18} />;
    };

    return (
        <div className="prd-page">

            <PageHeader className="page-header">
                <div>
                    <h1>Produtos</h1>
                    <p className="text-muted">Gerencie o catálogo, os preços e as fichas técnicas.</p>
                </div>
                <Button 
                    className="btn btn-primary" 
                    onClick={() => abrirModalEdicao()}
                >
                    <FiPlus size={18} style={{ marginRight: 6 }} />
                    Novo Produto
                </Button>
            </PageHeader>

<Card className="card">
    {loading ? (
        <div className="skeleton-container">
            <SkeletonFilters/>
            <SkeletonTable/>
        </div>
    ) : (
        <>
            <div className="prd-filters"><SearchBox className="search-box">
                <FiSearch size={20} className="search-icon" />
                <input
                    type="text"
                    placeholder="Buscar produto por nome ou categoria..."
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                />
                {busca && (
                    <button className="search-clear" onClick={handleLimparBusca} title="Limpar busca">
                        <FiX size={18} />
                    </button>
                )}
            </SearchBox><select aria-label="Filtrar categoria" value={filtroCategoria} onChange={e => setFiltroCategoria(e.target.value)}><option value="">Todas as categorias</option>{categoriasExistentes.map(c => <option key={c} value={c}>{c}</option>)}</select><span>{produtosFiltrados.length} de {produtos.length} produtos</span></div>
            <p className="prd-note">Os resultados consideram o custo dos ingredientes, sem despesas operacionais ou impostos.</p>
            <DataTable className="table-responsive">
                <table>
                    <thead>
                        <tr>
                            <th>Produto</th>
                            <th>Categoria</th>
                            <th>Preço de Venda</th>
                            <th>Custo de Preparo</th>
                            <th>Resultado por venda</th>
                            <th>Margem estimada</th>
                            <th className="text-center">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {produtosFiltrados.map((produto) => (
                            <tr key={produto.id} className="imp-detail-row" onClick={() => abrirModalIngrediente(produto)}>
                                <td>
                                    <div className="produto-info">
                                        <span className="produto-icon">{getIcon(produto)}</span>
                                        {produto.nome}
                                    </div>
                                </td>
                                <td><Badge className="badge">{produto.categoria || '-'}</Badge></td>
                                <td className="text-strong">R$ {formatarDecimal(parseFloat(produto.preco_venda))}</td>
                                <td>R$ {formatarDecimal(parseFloat(produto.custo))}</td>
                                <td className={getMargemClass(parseFloat(produto.margem))}>
                                    R$ {formatarDecimal((parseFloat(produto.preco_venda) - parseFloat(produto.custo)))}
                                </td>
                                <td className={getMargemClass(parseFloat(produto.margem))}>
                                    {produto.margem}%
                                </td>
                                <td>
                                    <div className="acoes"><IconButton className="btn-icon imp-detail-eye" title="Ver detalhes" onClick={event => { event.stopPropagation(); abrirModalIngrediente(produto); }}><FiEye size={18}/></IconButton></div>
                                </td>
                            </tr>
                        ))}
                        {produtosFiltrados.length === 0 && (
                            <tr>
                                <td colSpan="7" className="text-center text-muted">
                                    <FiPackage size={32} />
                                    <p>Nenhum produto encontrado</p>
                                    <span>{produtos.length ? "Altere os filtros para encontrar produtos." : "Cadastre seu primeiro produto"}</span>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </DataTable>
        </>
    )}
</Card>
            {modalIngrediente && (
                <FichaTecnicaModal abaInicial={abaInicial} onEditar={()=>abrirModalEdicao(produtos.find(p=>p.id===modalIngrediente.id)||modalIngrediente)} onExcluir={()=>handleDelete(modalIngrediente.id)} fecharModalIngrediente={fecharModalIngrediente} handleAdicionarIngrediente={handleAdicionarIngrediente} handleRemoverIngrediente={handleRemoverIngrediente} ingredienteId={ingredienteId} ingredientesDisponiveis={ingredientesDisponiveis} ingredientesProduto={ingredientesProduto} modalIngrediente={produtos.find(p => p.id === modalIngrediente.id) || modalIngrediente} quantidade={quantidade} setIngredienteId={setIngredienteId} setQuantidade={setQuantidade} />
            )}
            {modalEdicao && (
                <FormularioProdutoModal categoria={categoria} categoriasExistentes={categoriasExistentes} editandoId={editandoId} fecharModalEdicao={fecharModalEdicao} handleSubmit={handleSubmit} loading={loading} nome={nome} precoVenda={precoVenda} setCategoria={setCategoria} setNome={setNome} setPrecoVenda={setPrecoVenda} />
            )}

            

            

            {modalRemoverIngrediente && (
                <RemoverIngredienteModal confirmarRemocaoIngrediente={confirmarRemocaoIngrediente} modalRemoverIngrediente={modalRemoverIngrediente} setModalRemoverIngrediente={setModalRemoverIngrediente} />
            )}
        {modalConfirmacao && (
                <ExcluirProdutoModal confirmarExclusao={confirmarExclusao} modalConfirmacao={modalConfirmacao} setModalConfirmacao={setModalConfirmacao} />
            )}
</div>
    );
}

export default Produtos;
