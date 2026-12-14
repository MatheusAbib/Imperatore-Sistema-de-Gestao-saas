import { Skeleton, SkeletonTable } from '../ui/Skeleton';
import React, { useState, useEffect } from 'react';
import { logsService, adminService, authService } from '../../services/dominios';
import { useAuth } from '../../context/AuthContext';
import { Button, Card, PageHeader, SearchBox, Pagination } from '../ui';
import LimparLogsModal from '../modals/Logs/LimparLogsModal';
import TabelaAtividades, { modulos, perfis } from '../logs/TabelaAtividades';
import { FiSearch, FiX, FiTrash2, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { toast } from 'react-toastify';
import '../../assets/css/Logs.css';

const inicial = { modulo: '', estabelecimento_id: '', usuario_id: '', perfil: '', acao: '', data_inicio: '', data_fim: '' };
export default function Logs() {
    const { usuario } = useAuth();
    const isAdmin = usuario?.perfil === 'admin';
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erro, setErro] = useState(false);
    const [pagina, setPagina] = useState(1);
    const [total, setTotal] = useState(0);
    const [totalPaginas, setTotalPaginas] = useState(1);
    const [filtros, setFiltros] = useState(inicial);
    const [busca, setBusca] = useState('');
    const [termo, setTermo] = useState('');
    const [estabelecimentos, setEstabelecimentos] = useState([]);
    const [usuarios, setUsuarios] = useState([]);
    const [modalLimpar, setModalLimpar] = useState(false);
    const [revisao, setRevisao] = useState(0);
    useEffect(() => {
        const timer = setTimeout(() => { setTermo(busca.trim()); setPagina(1); }, 300);
        return () => clearTimeout(timer);
    }, [busca]);
    useEffect(() => {
        let ativo = true;
        setLoading(true); setErro(false);
        const params = new URLSearchParams({ ...filtros, busca: termo, pagina, limite: 20 });
        logsService.get(`/logs?${params}`).then(({ data }) => {
            if (!ativo) return;
            setLogs(data.logs || []); setTotal(data.total || 0);
            setTotalPaginas(Math.max(1, data.totalPaginas || 1));
        }).catch(() => { if (ativo) setErro(true); }).finally(() => { if (ativo) setLoading(false); });
        return () => { ativo = false; };
    }, [filtros, termo, pagina, revisao, isAdmin]);
    useEffect(() => {
        let ativo = true;
        (isAdmin ? adminService.get('/admin/usuarios/todos') : authService.get('/auth/usuarios')).then(({ data }) => { if (ativo) setUsuarios(Array.isArray(data) ? data : []); }).catch(() => {});
        if (isAdmin) adminService.get('/admin/estabelecimentos').then(({ data }) => { if (ativo) setEstabelecimentos(Array.isArray(data) ? data : []); }).catch(() => {});
        return () => { ativo = false; };
    }, [isAdmin]);
    const alterar = (campo, valor) => { setFiltros(f => ({ ...f, [campo]: valor })); setPagina(1); };
    const limpar = () => { setFiltros(inicial); setBusca(''); setTermo(''); setPagina(1); };
    const handleLimparLogs = async (criterios) => {
        try {
            const { data } = await logsService.delete(`/logs/limpar?${new URLSearchParams(criterios)}`);
            toast.success(data.mensagem); setModalLimpar(false); setPagina(1); setRevisao(v => v + 1);
        } catch (error) { toast.error(error.response?.data?.mensagem || 'Erro ao limpar registros'); }
    };
    const campo = (nome, label, opcoes) => <label className="ativ-filter">{label}<select value={filtros[nome]} onChange={e => alterar(nome, e.target.value)}><option value="">Todos</option>{opcoes.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>;
    return <div className="ativ-page">
        <PageHeader><div><h1>Histórico de atividades</h1><p>Acompanhe as ações realizadas no sistema.</p></div><Button className="btn btn-danger" onClick={() => setModalLimpar(true)}><FiTrash2/> Limpar registros</Button></PageHeader>
        <Card className="card ativ-card">
            <SearchBox><FiSearch className="search-icon" size={20}/><input aria-label="Buscar atividades" placeholder="Buscar por descrição, usuário ou ação..." value={busca} onChange={e => setBusca(e.target.value)}/>{busca && <button type="button" className="search-clear" title="Limpar busca" onClick={() => setBusca('')}><FiX/></button>}</SearchBox>
            <div className="ativ-filters">
                {campo('modulo', 'Módulo', modulos.map(m => [m.valor, m.label]))}
                {campo('perfil', 'Perfil', Object.entries(perfis))}
                {campo('usuario_id', 'Usuário', usuarios.map(u => [u.id, u.nome]))}
                {isAdmin && campo('estabelecimento_id', 'Estabelecimento', estabelecimentos.map(e => [e.id, e.nome]))}
                <label className="ativ-filter">Ação<input placeholder="Ex.: Login" value={filtros.acao} onChange={e => alterar('acao', e.target.value)}/></label>
                <label className="ativ-filter">De<input type="date" value={filtros.data_inicio} onChange={e => alterar('data_inicio', e.target.value)}/></label>
                <label className="ativ-filter">Até<input type="date" value={filtros.data_fim} min={filtros.data_inicio || undefined} onChange={e => alterar('data_fim', e.target.value)}/></label>
                <Button className="btn btn-secondary" onClick={limpar} disabled={!busca && !Object.values(filtros).some(Boolean)}><FiX/> Limpar filtros</Button>
            </div>
            <div className="ativ-count" aria-live="polite">{loading ? <Skeleton width={150}/> : `${total} registro(s) encontrado(s)`}</div>
            {erro ? <div className="ativ-empty">Não foi possível carregar os registros. <Button className="btn btn-secondary" onClick={() => setRevisao(v => v + 1)}>Tentar novamente</Button></div> : loading ? <SkeletonTable/> : <TabelaAtividades logs={logs} mostrarEstabelecimento={isAdmin}/>}
            {!loading && !erro && totalPaginas > 1 && <Pagination><Button className="btn btn-secondary" disabled={pagina <= 1} onClick={() => setPagina(p => p - 1)}><FiChevronLeft/></Button><span>Página {pagina} de {totalPaginas}</span><Button className="btn btn-secondary" disabled={pagina >= totalPaginas} onClick={() => setPagina(p => p + 1)}><FiChevronRight/></Button></Pagination>}
        </Card>
        {modalLimpar && <LimparLogsModal {...{ handleLimparLogs, setModalLimpar, isAdmin }}/>}
    </div>;
}
