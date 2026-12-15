import { correspondeBusca } from '../../utils/busca';
import '../../assets/css/DetalhesRegistros.css';
import { SkeletonTable, SkeletonFilters } from '../ui/Skeleton';
import { produtosService, ingredientesService } from '../../services/dominios';
import { formatarDecimal } from '../../utils/formatacao';
import FormularioProdutoModal from '../modals/Produtos/FormularioProdutoModal';
import ExcluirProdutoModal from '../modals/Produtos/ExcluirProdutoModal';
import FichaTecnicaModal from '../modals/Produtos/FichaTecnicaModal';
import ExclusaoDefinitivaModal from '../modals/Produtos/ExclusaoDefinitivaModal';
import RemoverIngredienteModal from '../modals/Produtos/RemoverIngredienteModal';
import { Badge, Button, Card, DataTable, IconButton, PageHeader, SearchBox } from '../ui';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { FiEye, FiPlus, FiPackage, FiTag, FiSearch, FiX, FiShoppingBag, FiCoffee } from 'react-icons/fi';
import '../../assets/css/Produtos.css';
import { toast } from 'react-toastify';

function Produtos({ produtoInicial, buscaGlobal }) {
    const aberturaInicial = useRef(false);
    const [produtos, setProdutos] = useState([]);
    const [exclusaoDefinitiva, setExclusaoDefinitiva] = useState(null);
    const [filtroArquivo, setFiltroArquivo] = useState('ativos');
    const [ingredientes, setIngredientes] = useState([]);
    const [nome, setNome] = useState('');
    const [extras, setExtras] = useState({"descricao": "", "codigo_interno": "", "disponivel_venda": 1,"tipo_produto":"preparado","insumo_id":"","custo_revenda":"","custo_manual":"","quantidade_revenda":1});
    const [precoVenda, setPrecoVenda] = useState('');
    const [categoria, setCategoria] = useState('');
    const [editandoId, setEditandoId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [modalEdicao, setModalEdicao] = useState(false);
    const [ingredienteId, setIngredienteId] = useState('');
    const [quantidade, setQuantidade] = useState('');
    const [busca, setBusca] = useState(() => sessionStorage.getItem('imp-produtos-busca') || '');
    useEffect(()=>{sessionStorage.setItem('imp-produtos-busca',busca);},[busca]);
    const [filtroCategoria, setFiltroCategoria] = useState(()=>sessionStorage.getItem('imp-produtos-categoria')||'');
    useEffect(()=>{sessionStorage.setItem('imp-produtos-categoria',filtroCategoria);},[filtroCategoria]);
    const [ingredientesProduto, setIngredientesProduto] = useState([]);
    const [modalConfirmacao, setModalConfirmacao] = useState(null);
    const [modalIngrediente, setModalIngrediente] = useState(null);
    const [abaInicial, setAbaInicial] = useState("geral");
    const [categoriasExistentes, setCategoriasExistentes] = useState([]);
    const [modalRemoverIngrediente, setModalRemoverIngrediente] = useState(null);











    const requisicaoFicha = useRef(0);

    const carregarIngredientesDoProduto = useCallback(async (produtoId) => {
        const requisicao = ++requisicaoFicha.current;

        try {
            const response = await produtosService.get(`/produtos/${produtoId}/ingredientes`);

            if (requisicao === requisicaoFicha.current) {
                setIngredientesProduto(Array.isArray(response.data) ? response.data : []);
            }
        } catch (error) {
            if (requisicao === requisicaoFicha.current) {
                setIngredientesProduto([]);
                toast.error('Não foi possível consultar a ficha técnica');
            }
        }
    }, []);

    const carregarProdutos = useCallback(async () => {
        setLoading(true);
        try {
            const response = await produtosService.get('/produtos?arquivados=1');
            setProdutos(response.data);
            if (produtoInicial != null && !aberturaInicial.current) {
                aberturaInicial.current = true;
                const produto = response.data.find(p => String(p.id) === String(produtoInicial));
                if (produto) { setAbaInicial(buscaGlobal ? "geral" : "ficha"); if (buscaGlobal) { setBusca(""); setFiltroCategoria(""); setFiltroArquivo("todos"); } setModalIngrediente(produto); await carregarIngredientesDoProduto(produto.id); }
                else toast.warning("Produto não encontrado");
            }
        } catch (error) {
            console.error('Erro ao carregar produtos', error);
        } finally {
            setLoading(false);
        }
    }, [produtoInicial, carregarIngredientesDoProduto, buscaGlobal]);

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
            const response = await produtosService.get('/produtos?arquivados=1');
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

    useEffect(() => {
        if (!modalIngrediente?.id) return;

        const atualizarFicha = () => carregarIngredientesDoProduto(modalIngrediente.id);

        window.addEventListener('reloadData', atualizarFicha);

        return () => window.removeEventListener('reloadData', atualizarFicha);
    }, [modalIngrediente?.id, carregarIngredientesDoProduto]);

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
                    categoria, ...extras
                });
                setModalIngrediente(anterior => anterior?.id === editandoId ? { ...anterior, nome, preco_venda: parseFloat(precoVenda), categoria, ...extras } : anterior);
                toast.success('Produto atualizado com sucesso');
            } else {
                await produtosService.post('/produtos', {
                    nome,
                    preco_venda: parseFloat(precoVenda),
                    categoria, ...extras
                });
                toast.success('Produto criado com sucesso');
            }
            setNome(''); setExtras({"descricao": "", "codigo_interno": "", "disponivel_venda": 1,"tipo_produto":"preparado","insumo_id":"","custo_revenda":"","custo_manual":"","quantidade_revenda":1});
            setPrecoVenda('');
            setCategoria('');
            setEditandoId(null);
            setModalEdicao(false);
            carregarProdutos();
            carregarCategorias();
            carregarIngredientes();
        } catch (error) {
            console.error('Erro ao salvar', error);
            toast.error(error.response?.data?.mensagem || 'Erro ao salvar produto');
        } finally {
            setLoading(false);
        }
    };

    const abrirModalEdicao = (produto = null) => {
        if (produto) {
            setNome(produto.nome);
            setExtras({descricao: produto.descricao ?? "",codigo_interno: produto.codigo_interno ?? "",disponivel_venda: produto.disponivel_venda ?? 1,tipo_produto:produto.tipo_produto || "preparado",custo_manual:produto.custo_manual ?? ""});
            setPrecoVenda(produto.preco_venda);
            setCategoria(produto.categoria || '');
            setEditandoId(produto.id);
        } else {
            setNome(''); setExtras({"descricao": "", "codigo_interno": "", "disponivel_venda": 1,"tipo_produto":"preparado","insumo_id":"","custo_revenda":"","custo_manual":"","quantidade_revenda":1});
            setPrecoVenda('');
            setCategoria('');
            setEditandoId(null);
        }
        setModalEdicao(true);
    };

    const fecharModalEdicao = () => {
        setModalEdicao(false);
        setNome(''); setExtras({"descricao": "", "codigo_interno": "", "disponivel_venda": 1,"tipo_produto":"preparado","insumo_id":"","custo_revenda":"","custo_manual":"","quantidade_revenda":1});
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
            toast.success('Produto arquivado com sucesso');
        } catch (error) {
            console.error('Erro ao deletar', error);
            toast.error('Erro ao arquivar produto');
        } finally {
            setModalConfirmacao(null);
        }
    };

    const excluirDefinitivamente = async (produto) => {
        try {
            await produtosService.delete(`/produtos/${produto.id}/definitivo`);
            setExclusaoDefinitiva(null);
            fecharModalIngrediente();
            await carregarProdutos();
            await carregarCategorias();
            toast.success('Produto excluído definitivamente');
        } catch (error) {
            toast.error(error.response?.data?.mensagem || 'Não foi possível excluir o produto');
        }
    };

    const restaurarProduto = async (produto) => {
        try {
            await produtosService.patch(`/produtos/${produto.id}/restaurar`);
            fecharModalIngrediente();
            await carregarProdutos();
            toast.success('Produto restaurado. Revise a disponibilidade para venda.');
        } catch (error) {
            toast.error(error.response?.data?.mensagem || 'Não foi possível restaurar o produto');
        }
    };

    const abrirModalIngrediente = async (produto) => {
        setIngredientesProduto([]);
        setAbaInicial("geral");
        setModalIngrediente(produto);
        await carregarIngredientesDoProduto(produto.id);
    };

    const fecharModalIngrediente = () => {
        requisicaoFicha.current += 1;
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
            await carregarIngredientesDoProduto(modalIngrediente.id);
            carregarProdutos();
            toast.success('Ingrediente adicionado com sucesso');
        } catch (error) {
            console.error('Erro ao adicionar ingrediente', error);
            toast.error(error.response?.data?.mensagem || 'Erro ao adicionar ingrediente');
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
            produtoNome: modalIngrediente?.nome,
            revenda: modalIngrediente?.tipo_produto === 'revenda'
        });
    };

    const confirmarRemocaoIngrediente = async () => {
        if (!modalRemoverIngrediente) return;
        try {
            await produtosService.delete(`/produtos/${modalIngrediente.id}/ingredientes/${modalRemoverIngrediente.ingredienteId}`);
            await carregarIngredientesDoProduto(modalIngrediente.id);
            carregarProdutos();
            toast.success('Insumo desvinculado com sucesso');
        } catch (error) {
            console.error('Erro ao desvincular insumo', error);
            toast.error(error.response?.data?.mensagem || 'Erro ao desvincular insumo');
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
        (filtroArquivo === 'todos' || (filtroArquivo === 'arquivados' ? Boolean(produto.arquivado_em) : !produto.arquivado_em)) && (!filtroCategoria || (produto.categoria || "") === filtroCategoria) && (correspondeBusca(produto.nome, busca) ||
        (produto.categoria && correspondeBusca(produto.categoria, busca)))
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
            </SearchBox><select aria-label="Filtrar categoria" value={filtroCategoria} onChange={e => setFiltroCategoria(e.target.value)}><option value="">Todas as categorias</option>{categoriasExistentes.map(c => <option key={c} value={c}>{c}</option>)}</select><select aria-label="Situação do produto" value={filtroArquivo} onChange={e => setFiltroArquivo(e.target.value)}><option value="ativos">Produtos ativos</option><option value="arquivados">Arquivados</option><option value="todos">Todos os produtos</option></select><span>{produtosFiltrados.length} de {produtos.length} produtos</span></div>
            <p className="prd-note">Os resultados consideram o custo dos insumos ou o custo manual, sem despesas operacionais ou impostos.</p>
            <DataTable className="table-responsive">
                <table>
                    <thead>
                        <tr>
                            <th>Produto</th>
                            <th>Categoria</th>
                            <th>Preço de Venda</th>
                            <th>Custo unitário</th>
                            <th>Lucro bruto por venda</th>
                            <th>Margem estimada</th>
                            <th className="text-center">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {produtosFiltrados.map((produto) => (
                            <tr key={produto.id} className={`imp-detail-row ${produto.arquivado_em ? "imp-produto-arquivado" : Number(produto.disponivel_venda ?? 1) === 0 ? "imp-produto-indisponivel" : ""}`} onClick={() => abrirModalIngrediente(produto)}>
                                <td>
                                    <div className="produto-info">
                                        <span className="produto-icon">{getIcon(produto)}</span>
                                        <div className="imp-produto-identificacao"><span>{produto.nome}</span>{produto.arquivado_em ? <small className="imp-produto-situacao">Arquivado</small> : Number(produto.disponivel_venda ?? 1) === 0 ? <small className="imp-produto-situacao">Indisponível</small> : null}</div>
                                    </div>
                                </td>
                                <td><Badge className="badge">{produto.categoria || '-'}</Badge></td>
                                <td className="text-strong">R$ {formatarDecimal(parseFloat(produto.preco_venda))}</td>
                                <td>{produto.custo == null ? <span className="prd-custo-pendente">Não calculado</span> : `R$ ${formatarDecimal(Number(produto.custo))}`}</td>
                                <td className={produto.margem == null ? "prd-custo-pendente" : getMargemClass(Number(produto.margem))}>
                                    {produto.custo == null ? "—" : `R$ ${formatarDecimal(Number(produto.preco_venda) - Number(produto.custo))}`}
                                </td>
                                <td className={produto.margem == null ? "prd-custo-pendente" : getMargemClass(Number(produto.margem))}>
                                    {produto.margem == null ? "—" : `${formatarDecimal(Number(produto.margem))}%`}
                                </td>
                                <td>
                                    <div className="acoes"><IconButton className="btn-icon imp-detail-eye" title="Ver detalhes" onClick={event => { event.stopPropagation(); abrirModalIngrediente(produto); }}><FiEye size={18}/></IconButton>{produto.arquivado_em ? <Button className="btn btn-secondary" onClick={e=>{e.stopPropagation();restaurarProduto(produto);}}>Restaurar</Button> : <Button className="btn btn-secondary" onClick={async e=>{e.stopPropagation();try{await produtosService.post(`/produtos/${produto.id}/duplicar`);await carregarProdutos();toast.success('Cópia criada, indisponível para venda');}catch{toast.error('Não foi possível duplicar');}}}>Duplicar</Button>}</div>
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
                <FichaTecnicaModal onExcluirDefinitivamente={()=>setExclusaoDefinitiva(modalIngrediente)} onRestaurar={()=>restaurarProduto(modalIngrediente)} abaInicial={abaInicial} onEditar={()=>abrirModalEdicao(produtos.find(p=>p.id===modalIngrediente.id)||modalIngrediente)} onExcluir={()=>handleDelete(modalIngrediente.id)} fecharModalIngrediente={fecharModalIngrediente} handleAdicionarIngrediente={handleAdicionarIngrediente} handleRemoverIngrediente={handleRemoverIngrediente} ingredienteId={ingredienteId} ingredientesDisponiveis={ingredientesDisponiveis} ingredientesProduto={ingredientesProduto} modalIngrediente={produtos.find(p => p.id === modalIngrediente.id) || modalIngrediente} quantidade={quantidade} setIngredienteId={setIngredienteId} setQuantidade={setQuantidade} />
            )}
            {modalEdicao && (
                <FormularioProdutoModal custo={produtos.find(p=>p.id===editandoId)?.custo} ingredientes={ingredientes} extras={extras} setExtras={setExtras} categoria={categoria} categoriasExistentes={categoriasExistentes} editandoId={editandoId} fecharModalEdicao={fecharModalEdicao} handleSubmit={handleSubmit} loading={loading} nome={nome} precoVenda={precoVenda} setCategoria={setCategoria} setNome={setNome} setPrecoVenda={setPrecoVenda} />
            )}

            

            

            {modalRemoverIngrediente && (
                <RemoverIngredienteModal confirmarRemocaoIngrediente={confirmarRemocaoIngrediente} modalRemoverIngrediente={modalRemoverIngrediente} setModalRemoverIngrediente={setModalRemoverIngrediente} />
            )}
        {modalConfirmacao && (
                <ExcluirProdutoModal confirmarExclusao={confirmarExclusao} modalConfirmacao={modalConfirmacao} setModalConfirmacao={setModalConfirmacao} />
            )}
{exclusaoDefinitiva && <ExclusaoDefinitivaModal produto={exclusaoDefinitiva} onClose={()=>setExclusaoDefinitiva(null)} onConfirmar={excluirDefinitivamente}/>}</div>
    );
}

export default Produtos;
