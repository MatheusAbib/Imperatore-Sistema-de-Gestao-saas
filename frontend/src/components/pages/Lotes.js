import React, { useState } from 'react';
import { FiPlus, FiTrash2, FiBox, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { lotesService } from '../../services/dominios';
import { Button, Card, DataTable, IconButton, Pagination } from '../ui';
import NovoLoteModal from '../modals/Lotes/NovoLoteModal';
import ExcluirLoteModal from '../modals/Lotes/ExcluirLoteModal';
import { diasValidade, dataEstoque } from '../../utils/estoque';

export default function Lotes({ loteAlvo, limparLoteAlvo, lotes, ingredientes, filtroIngrediente, setFiltroIngrediente, recarregar }) {
    const [ingredienteId, setIngredienteId] = useState('');
    const [quantidade, setQuantidade] = useState('');
    const [dataValidade, setDataValidade] = useState('');
    const [dataCompra, setDataCompra] = useState('');
    const [loteNome, setLoteNome] = useState('');
    const [unidadeSelecionada, setUnidadeSelecionada] = useState('');
    const [loading, setLoading] = useState(false);
    const [modalNovoLote, setModalNovoLote] = useState(false);
    const [modalConfirmacao, setModalConfirmacao] = useState(null);
    const [status, setStatus] = useState('todos');
    const [pagina, setPagina] = useState(() => Math.floor(Math.max(0,lotes.filter(l=>String(l.ingrediente_id)===String(filtroIngrediente)).findIndex(l=>String(l.id)===String(loteAlvo)))/8)+1);
    const classificar = l => { const d = diasValidade(l.data_validade); return d === null ? 'sem-data' : d < 0 ? 'vencido' : d === 0 ? 'hoje' : d <= 7 ? 'breve' : 'regular'; };
    const nomes = { vencido:'Vencido', hoje:'Vence hoje', breve:'Até 7 dias', regular:'Regular', 'sem-data':'Sem data válida' };
    const filtrados = lotes.filter(l => (!filtroIngrediente || String(l.ingrediente_id) === String(filtroIngrediente)) && (status === 'todos' || classificar(l) === status));
    const totalPaginas = Math.max(1, Math.ceil(filtrados.length / 8));
    const atual = Math.min(pagina, totalPaginas);
    const abrir = () => { const ing = ingredientes.find(i => String(i.id) === String(filtroIngrediente)); setIngredienteId(ing?.id || ''); setUnidadeSelecionada(ing?.unidade || ''); setQuantidade(''); setDataCompra(''); setDataValidade(''); setLoteNome(''); setModalNovoLote(true); };
    const handleIngredienteChange = (e) => {
        const id = e.target.value;
        setIngredienteId(id);
        const ingrediente = ingredientes.find(ing => String(ing.id) === String(id));
        setUnidadeSelecionada(ingrediente ? ingrediente.unidade : '');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!ingredienteId || !quantidade || !dataValidade) {
            toast.warning('Preencha todos os campos obrigatórios');
            return;
        }

        setLoading(true);
        try {
            await lotesService.post('/lotes', {
                ingrediente_id: parseInt(ingredienteId),
                quantidade: parseFloat(quantidade),
                data_validade: dataValidade,
                data_compra: dataCompra || null,
                lote: loteNome || null
            });
            setIngredienteId('');
            setQuantidade('');
            setDataValidade('');
            setLoteNome('');
            setUnidadeSelecionada('');
            setDataCompra('');
            setModalNovoLote(false);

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
            lote: loteEncontrado?.lote || 'N/A'
        });
    };

    const confirmarExclusao = async () => {
        if (!modalConfirmacao) return;
        setLoading(true);
        try {
            await lotesService.delete(`/lotes/${modalConfirmacao.id}`);
            await recarregar();
            toast.success('Lote excluído com sucesso');
        } catch (error) {
            console.error('Erro ao deletar lote', error);
            toast.error('Erro ao excluir lote');
        } finally {
            setLoading(false);
            setModalConfirmacao(null);
        }
    };

    return <>
        <div className="est-toolbar"><div><h2>Lotes com saldo</h2><p>Consulte entradas, saldos e vencimentos.</p></div><Button className="btn btn-primary" onClick={abrir}><FiPlus /> Novo lote</Button></div>
        <div className="est-stats">{['vencido','hoje','breve','regular'].map(k => <button type="button" key={k} aria-pressed={status === k} className={`est-stat ${status === k ? 'selected' : ''}`} onClick={() => {setStatus(status === k ? 'todos' : k);setPagina(1);}}><span>{nomes[k]}</span><strong className={`est-${k}`}>{lotes.filter(l => (!filtroIngrediente || String(l.ingrediente_id) === String(filtroIngrediente)) && classificar(l) === k).length}</strong></button>)}</div>
        <Card className="card est-table"><div className="est-filters"><select aria-label="Ingrediente" value={filtroIngrediente} onChange={e => {setFiltroIngrediente(e.target.value);limparLoteAlvo();setPagina(1);}}><option value="">Todos os ingredientes</option>{ingredientes.map(i => <option key={i.id} value={i.id}>{i.nome}</option>)}</select><select aria-label="Validade" value={status} onChange={e => {setStatus(e.target.value);setPagina(1);}}><option value="todos">Todas as validades</option>{Object.entries(nomes).map(([k,v]) => <option key={k} value={k}>{v}</option>)}</select><span>{filtrados.length} lotes</span></div>
        <DataTable className="table-responsive"><table><thead><tr><th>Ingrediente</th><th>Lote</th><th>Saldo</th><th>Compra</th><th>Validade</th><th>Status</th><th>Ações</th></tr></thead><tbody>{filtrados.slice((atual-1)*8,atual*8).map(l => <tr key={l.id} style={loteAlvo != null && String(l.id)===String(loteAlvo) ? {backgroundColor:"#f3e8df"} : undefined}><td>{l.ingrediente_nome}</td><td>{l.lote || '—'}</td><td>{l.quantidade} {l.unidade}</td><td>{dataEstoque(l.data_compra)}</td><td>{dataEstoque(l.data_validade)}</td><td><span className={`est-status est-${classificar(l)}`}>{nomes[classificar(l)]}</span></td><td><IconButton className="btn-icon btn-delete" title="Excluir lote" onClick={() => handleDelete(l.id)}><FiTrash2 size={16}/></IconButton></td></tr>)}{!filtrados.length && <tr><td colSpan="7" className="text-center text-muted"><FiBox size={24}/><p>Nenhum lote encontrado</p></td></tr>}</tbody></table></DataTable>
        {totalPaginas > 1 && <Pagination><Button className="btn btn-secondary" disabled={atual === 1} onClick={() => setPagina(atual-1)}><FiChevronLeft/></Button><span>Página {atual} de {totalPaginas}</span><Button className="btn btn-secondary" disabled={atual === totalPaginas} onClick={() => setPagina(atual+1)}><FiChevronRight/></Button></Pagination>}</Card>
            {modalNovoLote && (
                <NovoLoteModal dataCompra={dataCompra} dataValidade={dataValidade} handleIngredienteChange={handleIngredienteChange} handleSubmit={handleSubmit} ingredienteId={ingredienteId} ingredientes={ingredientes} loading={loading} loteNome={loteNome} quantidade={quantidade} setDataCompra={setDataCompra} setDataValidade={setDataValidade} setLoteNome={setLoteNome} setModalNovoLote={setModalNovoLote} setQuantidade={setQuantidade} unidadeSelecionada={unidadeSelecionada} />
            )}

            {modalConfirmacao && (
                <ExcluirLoteModal confirmarExclusao={confirmarExclusao} loading={loading} modalConfirmacao={modalConfirmacao} setModalConfirmacao={setModalConfirmacao} />
            )}
    </>;
}
