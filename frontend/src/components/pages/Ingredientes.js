import DetalhesIngredienteModal from '../modals/Ingredientes/DetalhesIngredienteModal';
import '../../assets/css/DetalhesRegistros.css';
import { SkeletonTable, SkeletonFilters } from '../ui/Skeleton';
import { ingredientesService } from '../../services/dominios';
import { diasValidade } from '../../utils/estoque';
import { formatarDecimal } from '../../utils/formatacao';
import FormularioIngredienteModal from '../modals/Ingredientes/FormularioIngredienteModal';
import ExcluirIngredienteModal from '../modals/Ingredientes/ExcluirIngredienteModal';
import { Button, Card, DataTable, IconButton, SearchBox } from '../ui';
import React, { useState, useEffect } from 'react';
import { FiEye, FiPlus, FiPackage, FiSearch, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';

function Ingredientes({ lotes = [], onLote, onProduto }) {
    const [selecionado, setSelecionado] = useState(null);
    const [ingredientes, setIngredientes] = useState([]);
    const [nome, setNome] = useState('');
    const [unidade, setUnidade] = useState('un');
    const [custoMedio, setCustoMedio] = useState('');
    const [fatorConversao, setFatorConversao] = useState('1');
    const [unidadeUso, setUnidadeUso] = useState('');
    const [editandoId, setEditandoId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [busca, setBusca] = useState('');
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

useEffect(() => {
    carregarIngredientes();

    const handleReload = () => {
        carregarIngredientes();
    };

    window.addEventListener('reloadData', handleReload);
    return () => window.removeEventListener('reloadData', handleReload);
}, []);

    const carregarIngredientes = async () => {
        setLoading(true);
        try {
            const response = await ingredientesService.get('/ingredientes');
            setIngredientes(response.data);
        } catch (error) {
            console.error('Erro ao carregar ingredientes', error);
            toast.error('Erro ao carregar ingredientes');
        } finally {
            setLoading(false);
        }
    };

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
                unidade_uso: unidadeUso || unidade
            };

            if (editandoId) {
                await ingredientesService.put(`/ingredientes/${editandoId}`, dados);
                setSelecionado(v=>v && v.id === editandoId ? {...v,...dados} : v);
                toast.success('Ingrediente atualizado com sucesso');
            } else {
                await ingredientesService.post('/ingredientes', dados);
                toast.success('Ingrediente criado com sucesso');
            }
            setNome('');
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
            setUnidade(ingrediente.unidade);
            setCustoMedio(ingrediente.custo_medio);
            setFatorConversao(ingrediente.fator_conversao || '1');
            setUnidadeUso(ingrediente.unidade_uso || ingrediente.unidade);
            setEditandoId(ingrediente.id);
        } else {
            setNome('');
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
        setNome('');
        setUnidade('un');
        setCustoMedio('');
        setFatorConversao('1');
        setUnidadeUso('');
        setEditandoId(null);
    };

    const handleDelete = async (id) => {
        const ing = ingredientes.find(i => i.id === id);
        setModalConfirmacao({ id, nome: ing?.nome });
    };

    const confirmarExclusao = async () => {
        if (!modalConfirmacao) return;
        try {
            await ingredientesService.delete(`/ingredientes/${modalConfirmacao.id}`);
            carregarIngredientes();
            setSelecionado(null);
            toast.success('Ingrediente excluído com sucesso');
            window.dispatchEvent(new Event("reloadData"));
        } catch (error) {
            console.error('Erro ao deletar', error);
            toast.error('Erro ao excluir ingrediente');
        } finally {
            setModalConfirmacao(null);
        }
    };

    const ingredientesFiltrados = ingredientes.filter(ingrediente =>
        ingrediente.nome.toLowerCase().includes(busca.toLowerCase())
    );

    const getCustoUso = (ingrediente) => {
        const custo = parseFloat(ingrediente.custo_medio) || 0;
        const fator = parseFloat(ingrediente.fator_conversao) || 1;
        return formatarDecimal((custo / fator));
    };

    return (
        <>

            <div className="est-toolbar"><div><h2>Ingredientes cadastrados</h2><p>Unidades, custos e saldo por ingrediente.</p></div><Button className="btn btn-primary" onClick={() => abrirModalEdicao()}><FiPlus /> Novo ingrediente</Button></div>

<Card className="card">
    {loading ? (
        <div className="skeleton-container">
            <SkeletonFilters/>
            <SkeletonTable/>
        </div>
    ) : (
        <>
            <SearchBox className="search-box">
                <FiSearch size={20} className="search-icon" />
                <input
                    type="text"
                    placeholder="Buscar ingrediente por nome..."
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                />
                {busca && (
                    <button className="search-clear" onClick={() => setBusca('')} title="Limpar busca">
                        <FiX size={18} />
                    </button>
                )}
            </SearchBox>
            <DataTable className="table-responsive">
                <table>
                    <thead>
                        <tr>
                            <th>Ingrediente</th>
                            <th>Unidade</th>
                            <th>Saldo registrado</th><th>Dentro da validade</th><th>Custo de Compra</th>
                            <th>Custo Unitário</th>
                            <th className="text-center">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {ingredientesFiltrados.map((ing) => (
                            <tr key={ing.id} className="imp-detail-row" onClick={() => setSelecionado(ing)}>
                                <td>
                                    <div className="produto-info">
                                        <span className="produto-icon"><FiPackage size={18} /></span>
                                        {ing.nome}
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
                                    <p>Nenhum ingrediente encontrado</p>
                                    <span>Cadastre seu primeiro ingrediente</span>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </DataTable>
        </>
    )}
</Card>
            {selecionado && <DetalhesIngredienteModal onLote={onLote} onProduto={onProduto} ingrediente={selecionado} onClose={()=>setSelecionado(null)} onEditar={()=>abrirModalEdicao(selecionado)} onExcluir={()=>handleDelete(selecionado.id)}/>}
            {modalEdicao && (
                <FormularioIngredienteModal custoMedio={custoMedio} editandoId={editandoId} fatorConversao={fatorConversao} fecharModalEdicao={fecharModalEdicao} handleSubmit={handleSubmit} loading={loading} nome={nome} setCustoMedio={setCustoMedio} setFatorConversao={setFatorConversao} setNome={setNome} setUnidade={setUnidade} setUnidadeUso={setUnidadeUso} unidade={unidade} unidadeUso={unidadeUso} unidades={unidades} />
            )}

            
        {modalConfirmacao && (
                <ExcluirIngredienteModal confirmarExclusao={confirmarExclusao} modalConfirmacao={modalConfirmacao} setModalConfirmacao={setModalConfirmacao} />
            )}
</>
    );
}

export default Ingredientes;
