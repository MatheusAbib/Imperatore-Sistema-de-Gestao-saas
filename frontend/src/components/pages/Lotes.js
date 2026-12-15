import ConsultaVinculosModal from '../modals/Estoque/ConsultaVinculosModal';

import RecebimentoModal from '../modals/Lotes/RecebimentoModal';
import { FiEdit2, FiEye, FiX } from 'react-icons/fi';
import '../../assets/css/DetalhesCatalogo.css';
import '../../assets/css/DetalhesRegistros.css';
import useFiltroPersistente from '../../utils/useFiltroPersistente';
import { ValidadeBadge, FiltroValidade } from '../ui/Validade';
import React, { useState } from 'react';
import { FiPlus, FiTrash2, FiBox, FiChevronLeft, FiChevronRight, FiSearch } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { lotesService } from '../../services/dominios';
import { Button, Card, DataTable, IconButton, Pagination, Modal, ModalHeader, ModalBody, ModalFooter, ModalClose } from '../ui';
import NovoLoteModal from '../modals/Lotes/NovoLoteModal';
import ExcluirLoteModal from '../modals/Lotes/ExcluirLoteModal';
import { statusValidade, dataEstoque } from '../../utils/estoque';

export default function Lotes({ buscaInicial, repor, limparReposicao, loteAlvo, limparLoteAlvo, lotes, ingredientes, filtroIngrediente, setFiltroIngrediente, recarregar }) {
    const [multiplo,setMultiplo] = useState(false);
    const [edicao,setEdicao] = useState(null);
    const [detalheSelecionado,setDetalhe] = useState(null);
    const [consultaInsumo,setConsultaInsumo] = useState(null);
    const detalhe = detalheSelecionado
        ? lotes.find(l => String(l.id) === String(detalheSelecionado.id)) || detalheSelecionado
        : null;
    React.useEffect(() => {
        if (detalheSelecionado && !lotes.some(l => String(l.id) === String(detalheSelecionado.id))) {
            setDetalhe(null);
        }
    }, [lotes, detalheSelecionado]);
    const [ingredienteId, setIngredienteId] = useState(()=>repor?filtroIngrediente:'');
    const [extras,setExtras]=useState(()=>repor?{custo_unitario:ingredientes.find(i=>String(i.id)===String(filtroIngrediente))?.custo_medio ?? '',data_recebimento:new Date().toLocaleDateString('sv-SE'),fornecedor:'',observacoes:''}:{});
    const [quantidade, setQuantidade] = useState('');
    const [dataValidade, setDataValidade] = useState('');
    const [dataCompra, setDataCompra] = useState('');
    const [loteNome, setLoteNome] = useState('');
    const [unidadeSelecionada, setUnidadeSelecionada] = useState(()=>repor?ingredientes.find(i=>String(i.id)===String(filtroIngrediente))?.unidade || '':'');
    const [loading, setLoading] = useState(false);
    const [modalNovoLote, setModalNovoLote] = useState(Boolean(repor));
    const fecharNovoLote = valor => {setModalNovoLote(valor);if(!valor) limparReposicao?.();};
    const [modalConfirmacao, setModalConfirmacao] = useState(null);
    const [status, setStatus] = useFiltroPersistente('lotes-status','todos');
    const [busca, setBusca] = useState('');
    const [pagina, setPagina] = useState(() => Math.floor(Math.max(0,lotes.filter(l=>String(l.ingrediente_id)===String(filtroIngrediente)).findIndex(l=>String(l.id)===String(loteAlvo)))/8)+1);
    const buscaAberta = React.useRef(false);
    React.useEffect(() => { if (buscaInicial == null || buscaAberta.current) return; const item = lotes.find(l => String(l.id) === String(buscaInicial)); if (item) { buscaAberta.current = true; setStatus("todos"); setFiltroIngrediente(String(item.ingrediente_id)); setPagina(Math.floor(lotes.filter(l => String(l.ingrediente_id) === String(item.ingrediente_id)).findIndex(l => String(l.id) === String(item.id))/8)+1); setDetalhe(item); } }, [buscaInicial, lotes, setStatus, setFiltroIngrediente]);
    const classificar = l => statusValidade(l.data_validade);
    const normalizarBusca = valor => String(valor ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').trim();
    const termoBusca = normalizarBusca(busca);
    const filtrados = lotes.filter(l => {
        const saldo = Number(l.quantidade);
        const saldoTexto = [String(l.quantidade ?? ''), Number.isFinite(saldo) ? saldo.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) : '', l.unidade || ''].join(' ');
        const correspondeBusca = !termoBusca || [
            l.ingrediente_nome,
            l.lote,
            saldoTexto
        ].some(valor => normalizarBusca(valor).includes(termoBusca));

        return (!filtroIngrediente || String(l.ingrediente_id) === String(filtroIngrediente))
            && (status === 'todos' || classificar(l) === status)
            && correspondeBusca;
    });
    const totalPaginas = Math.max(1, Math.ceil(filtrados.length / 8));
    const atual = Math.min(pagina, totalPaginas);
    const abrir = () => { const ing = ingredientes.find(i => String(i.id) === String(filtroIngrediente)); setExtras({custo_unitario:ing?.custo_medio ?? "",data_recebimento:new Date().toLocaleDateString("sv-SE"),fornecedor:"",observacoes:""}); setIngredienteId(ing?.id || ''); setUnidadeSelecionada(ing?.unidade || ''); setQuantidade(''); setDataCompra(''); setDataValidade(''); setLoteNome(''); setModalNovoLote(true); };
    const handleIngredienteChange = (e) => {
        const id = e.target.value;
        setIngredienteId(id);
        const ingrediente = ingredientes.find(ing => String(ing.id) === String(id));
        setExtras(v=>({...v,custo_unitario:ingrediente?.custo_medio ?? ""}));
        setUnidadeSelecionada(ingrediente ? ingrediente.unidade : '');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!quantidade || Number(quantidade) <= 0 || !dataValidade) {
            toast.warning('Preencha a quantidade e a validade corretamente');
            return;
        }

        setLoading(true);
        try {
            await lotesService.post('/lotes', {
                ingrediente_id: ingredienteId ? parseInt(ingredienteId) : null,
                quantidade: parseFloat(quantidade),
                data_validade: dataValidade,
                data_compra: dataCompra || null,
                lote: loteNome || null, ...extras
            });
            setIngredienteId('');
            setQuantidade('');
            setDataValidade('');
            setLoteNome('');
            setUnidadeSelecionada('');
            setDataCompra('');
            fecharNovoLote(false);

            await recarregar();
            toast.success('Lote registrado com sucesso!');
        } catch (error) {
            console.error('Erro ao registrar lote', error);
            toast.error('Erro ao registrar lote');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        const loteEncontrado = lotes.find(l => l.id === id);
        setModalConfirmacao({
            id,
            nome: loteEncontrado?.ingrediente_nome || 'lote',
            lote: loteEncontrado?.lote || 'N/A', saldo: Number(loteEncontrado?.quantidade), unidade: loteEncontrado?.unidade
        });
    };

    const confirmarExclusao = async (quantidade, motivo) => {
        if (!modalConfirmacao) return;
        setLoading(true);
        try {
            await lotesService.post(`/lotes/${modalConfirmacao.id}/perda`, { quantidade, motivo });
            await recarregar();
            toast.success('Perda registrada com sucesso');
            setModalConfirmacao(null);
            window.dispatchEvent(new Event('reloadData'));
        } catch (error) {
            console.error('Erro ao deletar lote', error);
            toast.error(error.response?.data?.mensagem || 'Erro ao registrar perda');
        } finally {
            setLoading(false);
        }
    };

    return <>
        <div className="est-toolbar"><div><h2>Lotes com saldo</h2><p>Consulte entradas, saldos e vencimentos.</p></div><div className="acoes"><Button className="btn btn-secondary" onClick={()=>setMultiplo(true)}>Recebimento múltiplo</Button><Button className="btn btn-primary" onClick={abrir}><FiPlus /> Novo lote</Button></div></div>
        <div className="est-stats">{['vencido','hoje','breve','regular'].map(k => <button type="button" key={k} aria-pressed={status === k} className={`est-stat ${status === k ? 'selected' : ''}`} onClick={() => {setStatus(status === k ? 'todos' : k);setPagina(1);}}><ValidadeBadge status={k}/><strong className={`est-${k}`}>{lotes.filter(l => (!filtroIngrediente || String(l.ingrediente_id) === String(filtroIngrediente)) && classificar(l) === k).length}</strong></button>)}</div>
        <Card className="card est-table"><div className="est-filters">
        <div className="est-search">
            <FiSearch size={17}/>
            <input
                type="search"
                aria-label="Buscar lotes"
                placeholder="Buscar por item, lote ou saldo..."
                value={busca}
                onChange={e => {setBusca(e.target.value);setPagina(1);}}
            />
        </div>
        <select aria-label="Item de estoque" value={filtroIngrediente} onChange={e => {setFiltroIngrediente(e.target.value);limparLoteAlvo();setPagina(1);}}><option value="">Todos os itens de estoque</option>{ingredientes.map(i => <option key={i.id} value={i.id}>{i.nome}</option>)}</select><FiltroValidade value={status} onChange={v => {setStatus(v);setPagina(1);}}/><span>{filtrados.length} lotes</span></div>
        <DataTable className="table-responsive"><table><thead><tr><th>Item de estoque</th><th>Lote</th><th>Saldo</th><th>Compra</th><th>Validade</th><th>Status</th><th>Ações</th></tr></thead><tbody>{filtrados.slice((atual-1)*8,atual*8).map(l => <tr key={l.id} className={`imp-detail-row ${loteAlvo != null && String(l.id)===String(loteAlvo) ? "imp-lote-destaque" : ""}`} onClick={()=>setDetalhe(l)}><td>{l.ingrediente_nome || "Sem insumo vinculado"}</td><td>{l.lote || '—'}</td><td>{l.quantidade} {l.unidade}</td><td>{dataEstoque(l.data_compra)}</td><td>{dataEstoque(l.data_validade)}</td><td><ValidadeBadge data={l.data_validade}/></td><td><div className="acoes" onClick={e=>e.stopPropagation()}><IconButton className="btn-icon imp-detail-eye" title="Consultar lote" aria-label="Consultar lote" onClick={()=>setDetalhe(l)}><FiEye size={18}/></IconButton></div></td></tr>)}{!filtrados.length && <tr><td colSpan="7" className="text-center text-muted"><FiBox size={24}/><p>Nenhum lote encontrado</p></td></tr>}</tbody></table></DataTable>
        {totalPaginas > 1 && <Pagination><Button className="btn btn-secondary" disabled={atual === 1} onClick={() => setPagina(atual-1)}><FiChevronLeft/></Button><span>Página {atual} de {totalPaginas}</span><Button className="btn btn-secondary" disabled={atual === totalPaginas} onClick={() => setPagina(atual+1)}><FiChevronRight/></Button></Pagination>}</Card>
            {detalhe && (
                <Modal className="modal modal-large imp-catalog-detail" onClose={() => setDetalhe(null)}>
                    <ModalHeader>
                        <h3>Detalhes do lote</h3>
                        <ModalClose onClick={() => setDetalhe(null)}>
                            <FiX size={20}/>
                        </ModalClose>
                    </ModalHeader>

                    <ModalBody>
                        <h4 className="imp-catalog-name">
                            {detalhe.lote || `Lote #${detalhe.id}`}
                        </h4>

                        <div className="imp-catalog-fields">
                            {[
                                ['Identificação do lote', detalhe.lote || 'Não informado'],
                                ['Situação', <ValidadeBadge data={detalhe.data_validade}/>],
                                ['Insumo vinculado', detalhe.ingrediente_id ? (
    <button
        type="button"
        className="imp-lote-nome-link"
        onClick={() => setConsultaInsumo(
            ingredientes.find(i => String(i.id) === String(detalhe.ingrediente_id)) ||
            {id: detalhe.ingrediente_id, nome: detalhe.ingrediente_nome}
        )}
    >
        {detalhe.ingrediente_nome || 'Consultar insumo'}
    </button>
) : 'Sem insumo vinculado'],
                                ['Saldo atual', `${detalhe.quantidade} ${detalhe.unidade || ''}`],
                                ['Data de compra', dataEstoque(detalhe.data_compra)],
                                ['Data de recebimento', dataEstoque(detalhe.data_recebimento)],
                                ['Data de validade', dataEstoque(detalhe.data_validade)],
                                ['Custo unitário', detalhe.custo_unitario == null ? 'Não informado' : Number(detalhe.custo_unitario).toLocaleString('pt-BR', {style:'currency', currency:'BRL'})],
                                ['Fornecedor', detalhe.fornecedor_nome || detalhe.fornecedor || 'Não informado'],
                                ['Observações', detalhe.observacoes || 'Nenhuma observação']
                            ].map(([label, value]) => (
                                <div key={label}>
                                    <small>{label}</small>
                                    <strong>{value}</strong>
                                </div>
                            ))}
                        </div>
                    </ModalBody>

                    <ModalFooter>
                        <Button
                            className="btn btn-danger"
                            disabled={Number(detalhe.quantidade) <= 0}
                            onClick={() => {
                                handleDelete(detalhe.id);
                            }}
                        >
                            <FiTrash2 size={16}/> Excluir
                        </Button>

                        <Button
                            className="btn btn-primary"
                            onClick={() => {
                                setEdicao(detalhe);
                            }}
                        >
                            <FiEdit2 size={16}/> Editar
                        </Button>
                    </ModalFooter>
                </Modal>
            )}

            {consultaInsumo && (
    <ConsultaVinculosModal
        ingrediente={consultaInsumo}
        modo="estoque"
        onClose={() => {
            setConsultaInsumo(null);
            recarregar();
        }}
    />
)}

{(multiplo||edicao)&&<RecebimentoModal ingredientes={ingredientes} editar={edicao} onClose={()=>{setMultiplo(false);setEdicao(null);}} onSaved={async()=>{await recarregar();window.dispatchEvent(new Event("reloadData"));}}/>}
            {modalNovoLote && (
                <NovoLoteModal fornecedores={[...new Set(lotes.map(l=>l.fornecedor).filter(Boolean))]} extras={extras} setExtras={setExtras} dataCompra={dataCompra} dataValidade={dataValidade} handleIngredienteChange={handleIngredienteChange} handleSubmit={handleSubmit} ingredienteId={ingredienteId} ingredientes={ingredientes} loading={loading} loteNome={loteNome} quantidade={quantidade} setDataCompra={setDataCompra} setDataValidade={setDataValidade} setLoteNome={setLoteNome} setModalNovoLote={fecharNovoLote} setQuantidade={setQuantidade} unidadeSelecionada={unidadeSelecionada} />
            )}

            {modalConfirmacao && (
                <ExcluirLoteModal confirmarExclusao={confirmarExclusao} loading={loading} modalConfirmacao={modalConfirmacao} setModalConfirmacao={setModalConfirmacao} />
            )}
    </>;
}

