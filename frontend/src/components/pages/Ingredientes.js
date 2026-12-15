
import '../../assets/css/Produtos.css';
import { correspondeBusca } from '../../utils/busca';
import useFiltroPersistente from '../../utils/useFiltroPersistente';
import DetalhesIngredienteModal from '../modals/Ingredientes/DetalhesIngredienteModal';
import '../../assets/css/DetalhesRegistros.css';
import { SkeletonTable, SkeletonFilters } from '../ui/Skeleton';
import { ingredientesService } from '../../services/dominios';
import { diasValidade } from '../../utils/estoque';
import { formatarDecimal } from '../../utils/formatacao';
import FormularioIngredienteModal from '../modals/Ingredientes/FormularioIngredienteModal';
import ExcluirIngredienteModal from '../modals/Ingredientes/ExcluirIngredienteModal';
import { Button, Card, DataTable, IconButton, SearchBox } from '../ui';
import React, { useState, useEffect, useCallback } from 'react';
import { FiEye, FiPlus, FiPackage, FiSearch, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';

function Ingredientes({ lotes = [], onLote, onProduto, onRepor, buscaInicial }) {
    const [selecionado, setSelecionado] = useState(null);
    const buscaAberta = React.useRef(false);
    const [ingredientes, setIngredientes] = useState([]);
    const [nome, setNome] = useState('');
    const [extras, setExtras] = useState({"categoria": "", "estoque_minimo": "", "armazenamento": ""});
    const [unidade, setUnidade] = useState('un');
    const [custoMedio, setCustoMedio] = useState('');
    const [fatorConversao, setFatorConversao] = useState('1');
    const [unidadeUso, setUnidadeUso] = useState('');
    const [editandoId, setEditandoId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [busca, setBusca] = useFiltroPersistente('insumos-busca');
    const [situacao, setSituacao] = useFiltroPersistente('insumos-situacao', 'ativos');
    const [processando, setProcessando] = useState(false);
    const [modalEdicao, setModalEdicao] = useState(false);
    const [modalConfirmacao, setModalConfirmacao] = useState(null);

    const unidades = [
        { valor: 'un', label: 'Unidade (un)' },
        { valor: 'kg', label: 'Quilograma (kg)' },
        { valor: 'g', label: 'Grama (g)' },
        { valor: 'l', label: 'Litro (l)' },
        { valor: 'ml', label: 'Mililitro (ml)' },
        { valor: 'cx', label: 'Caixa (cx)' },
        { valor: 'pct', label: 'Pacote (pct)' },
        { valor: 'lata', label: 'Lata' },
        { valor: 'garrafa', label: 'Garrafa' },
        { valor: 'porcao', label: 'Porção' }
    ];

    const carregarIngredientes = useCallback(async () => {
        setLoading(true);
        try {
            const response = await ingredientesService.get('/ingredientes?arquivados=1');
            setIngredientes(response.data);
            if (buscaInicial != null && !buscaAberta.current) { buscaAberta.current = true; const item = response.data.find(i => String(i.id) === String(buscaInicial)); if (item) { setBusca(""); setSituacao("todos"); setSelecionado(item); } }
        } catch (error) {
            console.error('Erro ao carregar ingredientes', error);
            toast.error('Erro ao carregar ingredientes');
        } finally {
            setLoading(false);
        }
    }, [buscaInicial, setBusca, setSituacao]);

    useEffect(() => {
        carregarIngredientes();
        window.addEventListener('reloadData', carregarIngredientes);
        return () => window.removeEventListener('reloadData', carregarIngredientes);
    }, [carregarIngredientes]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!nome || !unidade) {
            toast.warning('Preencha nome e unidade');
            return;
        }

        if (parseFloat(fatorConversao) <= 0) {
            toast.warning('O fator de conversão deve ser maior que 0');
            return;
        }

        setLoading(true);
        try {
            const dados = {
                nome,
                unidade,
                custo_medio: parseFloat(custoMedio) || 0,
                fator_conversao: parseFloat(fatorConversao) || 1,
                unidade_uso: unidadeUso || unidade, ...extras
            };

            if (editandoId) {
                await ingredientesService.put(`/ingredientes/${editandoId}`, dados);
                setSelecionado(v=>v && v.id === editandoId ? {...v,...dados} : v);
                toast.success('Ingrediente atualizado com sucesso');
            } else {
                await ingredientesService.post('/ingredientes', dados);
                toast.success('Ingrediente criado com sucesso');
            }
            setNome(''); setExtras({"categoria": "", "estoque_minimo": "", "armazenamento": ""});
            setUnidade('un');
            setCustoMedio('');
            setFatorConversao('1');
            setUnidadeUso('');
            setEditandoId(null);
            setModalEdicao(false);
            await carregarIngredientes();
            window.dispatchEvent(new Event("reloadData"));
        } catch (error) {
            console.error('Erro ao salvar', error);
            toast.error('Erro ao salvar ingrediente');
        } finally {
            setLoading(false);
        }
    };

    const abrirModalEdicao = (ingrediente = null) => {
        if (ingrediente) {
            setNome(ingrediente.nome);
            setExtras({categoria: ingrediente.categoria ?? "",estoque_minimo: ingrediente.estoque_minimo ?? "",armazenamento: ingrediente.armazenamento ?? ""});
            setUnidade(ingrediente.unidade);
            setCustoMedio(ingrediente.custo_medio);
            setFatorConversao(ingrediente.fator_conversao || '1');
            setUnidadeUso(ingrediente.unidade_uso || ingrediente.unidade);
            setEditandoId(ingrediente.id);
        } else {
            setNome(''); setExtras({"categoria": "", "estoque_minimo": "", "armazenamento": ""});
            setUnidade('un');
            setCustoMedio('');
            setFatorConversao('1');
            setUnidadeUso('');
            setEditandoId(null);
        }
        setModalEdicao(true);
    };

    const fecharModalEdicao = () => {
        setModalEdicao(false);
        setNome(''); setExtras({"categoria": "", "estoque_minimo": "", "armazenamento": ""});
        setUnidade('un');
        setCustoMedio('');
        setFatorConversao('1');
        setUnidadeUso('');
        setEditandoId(null);
    };

    const solicitarOperacao = (ing, acao) => {
        setModalConfirmacao({ id: ing.id, nome: ing.nome, acao });
    };

    const confirmarExclusao = async () => {
        if (!modalConfirmacao || processando) return;

        const { id, acao } = modalConfirmacao;
        setProcessando(true);

        try {
            if (acao === 'restaurar') {
                await ingredientesService.patch(`/ingredientes/${id}/restaurar`);
            } else {
                await ingredientesService.delete(
                    `/ingredientes/${id}${acao === 'excluir' ? '/definitivo' : ''}`
                );
            }

            const mensagens = {
                arquivar: 'Insumo arquivado com sucesso',
                restaurar: 'Insumo restaurado com sucesso',
                excluir: 'Insumo excluído definitivamente'
            };

            toast.success(mensagens[acao]);
            setSelecionado(null);
            setModalConfirmacao(null);
            await carregarIngredientes();
            window.dispatchEvent(new Event('reloadData'));
        } catch (error) {
            toast.error(error.response?.data?.mensagem || 'Não foi possível realizar a operação');
        } finally {
            setProcessando(false);
        }
    };

    const ingredientesFiltrados = ingredientes.filter(ingrediente => {
        const arquivado = Boolean(ingrediente.arquivado_em);
        const filtroSituacao = situacao || 'ativos';

        return correspondeBusca(ingrediente.nome, busca) &&
            (filtroSituacao === 'todos' ||
            (filtroSituacao === 'arquivados' ? arquivado : !arquivado));
    });

    const getCustoUso = (ingrediente) => {
        const custo = parseFloat(ingrediente.custo_medio) || 0;
        const fator = parseFloat(ingrediente.fator_conversao) || 1;
        return formatarDecimal((custo / fator));
    };

    return (
        <>

            <div className="est-toolbar"><div><h2>Insumos cadastrados</h2><p>Unidades, custos e saldo por insumo.</p></div><Button className="btn btn-primary" onClick={() => abrirModalEdicao()}><FiPlus /> Novo insumo</Button></div>

<Card className="card">
    {loading ? (
        <div className="skeleton-container">
            <SkeletonFilters/>
            <SkeletonTable/>
        </div>
    ) : (
        <>
            <div className="prd-filters">
            <SearchBox className="search-box">
                <FiSearch size={20} className="search-icon" />
                <input
                    type="text"
                    placeholder="Buscar insumo por nome..."
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                />
                {busca && (
                    <button className="search-clear" onClick={() => setBusca('')} title="Limpar busca">
                        <FiX size={18} />
                    </button>
                )}
            </SearchBox>
            <select
                
                aria-label="Situação do insumo"
                value={situacao || 'ativos'}
                onChange={e => setSituacao(e.target.value)}
            >
                <option value="ativos">Insumos ativos</option>
                <option value="arquivados">Arquivados</option>
                <option value="todos">Todos os insumos</option>
            </select>
            <span>{ingredientesFiltrados.length} de {ingredientes.length} insumos</span>
            </div>
            <DataTable className="table-responsive">
                <table>
                    <thead>
                        <tr>
                            <th>Insumo</th>
                            <th>Unidade</th>
                            <th>Saldo registrado</th><th>Dentro da validade</th><th>Custo de Compra</th>
                            <th>Custo Unitário</th>
                            <th className="text-center">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {ingredientesFiltrados.map((ing) => (
                            <tr key={ing.id} className={`imp-detail-row ${ing.arquivado_em ? "imp-insumo-arquivado" : ""}`} onClick={() => setSelecionado(ing)}>
                                <td>
                                    <div className="produto-info">
                                        <span className="produto-icon"><FiPackage size={18} /></span>
                                        <span className="imp-insumo-nome">
    {ing.nome}
    {ing.arquivado_em && <small className="imp-insumo-status">Arquivado</small>}
</span>
                                    </div>
                                </td>
                                <td>{ing.unidade}</td><td>{formatarDecimal(lotes.filter(l => String(l.ingrediente_id) === String(ing.id)).reduce((total, l) => total + (Number(l.quantidade) || 0), 0))} {ing.unidade}</td>
                                <td>{formatarDecimal(lotes.filter(l => String(l.ingrediente_id) === String(ing.id) && diasValidade(l.data_validade) !== null && diasValidade(l.data_validade) >= 0).reduce((total,l) => total + (Number(l.quantidade) || 0),0))} {ing.unidade}</td><td>R$ {parseFloat(ing.custo_medio).toFixed(2)}</td>
                                <td>
                                    <span style={{ fontWeight: 'bold'}}>
                                        R$ {getCustoUso(ing)} / {ing.unidade_uso || ing.unidade}
                                    </span>
                                </td>
                                <td>
                                    <div className="acoes"><IconButton className="btn-icon imp-detail-eye" title="Ver detalhes" onClick={event => { event.stopPropagation(); setSelecionado(ing); }}><FiEye size={18}/></IconButton></div>
                                </td>
                            </tr>
                        ))}
                        {ingredientesFiltrados.length === 0 && (
                            <tr>
                                <td colSpan="7" className="text-center text-muted">
                                    <FiPackage size={32} />
                                    <p>Nenhum insumo encontrado</p>
                                    <span>Confira os filtros selecionados.</span>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </DataTable>
        </>
    )}
</Card>
            {selecionado && <DetalhesIngredienteModal onRepor={()=>onRepor(selecionado.id)} onLote={onLote} onProduto={onProduto} ingrediente={selecionado} onClose={()=>setSelecionado(null)} onEditar={()=>abrirModalEdicao(selecionado)} onExcluir={()=>solicitarOperacao(selecionado, "arquivar")} onRestaurar={()=>solicitarOperacao(selecionado, "restaurar")} onExcluirDefinitivamente={()=>solicitarOperacao(selecionado, "excluir")}/>}
            {modalEdicao && (
                <FormularioIngredienteModal extras={extras} setExtras={setExtras} custoMedio={custoMedio} editandoId={editandoId} fatorConversao={fatorConversao} fecharModalEdicao={fecharModalEdicao} handleSubmit={handleSubmit} loading={loading} nome={nome} setCustoMedio={setCustoMedio} setFatorConversao={setFatorConversao} setNome={setNome} setUnidade={setUnidade} setUnidadeUso={setUnidadeUso} unidade={unidade} unidadeUso={unidadeUso} unidades={unidades} />
            )}

            
        {modalConfirmacao && (
                <ExcluirIngredienteModal processando={processando} confirmarExclusao={confirmarExclusao} modalConfirmacao={modalConfirmacao} setModalConfirmacao={setModalConfirmacao} />
            )}
</>
    );
}

export default Ingredientes;

