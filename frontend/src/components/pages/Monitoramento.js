import { SkeletonMonitor } from '../ui/Skeleton';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FiServer, FiDatabase, FiRefreshCw, FiClock, FiAlertCircle, FiCheckCircle, FiClipboard, FiActivity, FiSearch } from 'react-icons/fi';
import { adminService } from '../../services/dominios';
import { PageHeader } from '../ui';
import '../../assets/css/Monitoramento.css';

const numero = v => Number(v || 0).toLocaleString('pt-BR');
const data = v => v ? new Date(v).toLocaleString('pt-BR') : 'Não registrada';

export default function Monitoramento() {
    const [dados, setDados] = useState(null);
    const [servicos, setServicos] = useState({ api: null, banco: null, tempo: null });
    const [erro, setErro] = useState('');
    const [ocupado, setOcupado] = useState(false);
    const [busca, setBusca] = useState('');
    const [est, setEst] = useState('');
    const [situacao, setSituacao] = useState('');
    const [expandido, setExpandido] = useState(null);
    const emCurso = useRef(false);
    const ativo = useRef(false);
    const consultar = useCallback(async () => {
        if (emCurso.current) return;
        emCurso.current = true;
        setOcupado(true);
        const inicio = performance.now();
        try {
            const r = await adminService.get('/admin/monitoramento', { timeout: 15000 });
            if (!ativo.current) return;
            setDados(r.data);
            setServicos({ api: true, banco: true, tempo: Math.round(performance.now() - inicio) });
            setErro('');
        } catch (e) {
            if (!ativo.current) return;
            setServicos({ api: e.response ? false : null, banco: e.response?.data?.banco ?? null, tempo: null });
            setErro('Não foi possível atualizar a operação. Os últimos dados disponíveis podem estar desatualizados.');
        } finally {
            emCurso.current = false;
            if (ativo.current) setOcupado(false);
        }
    }, []);
    useEffect(() => {
        ativo.current = true;
        consultar();
        const timer = setInterval(consultar, 30000);
        return () => { ativo.current = false; clearInterval(timer); };
    }, [consultar]);
    const todos = dados?.operacao || [];
    const linhas = todos.filter(e => (!est || String(e.id) === est) && (!situacao || e.status === situacao) && e.nome.toLowerCase().includes(busca.trim().toLowerCase()));
    const soma = k => linhas.reduce((a,e) => a + Number(e[k] || 0), 0);
    const alertas = linhas.filter(e => Number(e.antigas) || Number(e.atrasados));
    if (!dados && !erro) return <div className="mon-page"><PageHeader><div><h1>Monitoramento</h1><p className="text-muted">Disponibilidade dos serviços e operação dos estabelecimentos</p></div></PageHeader><SkeletonMonitor/></div>;
    return <div className="mon-page">
        <PageHeader><div><h1>Monitoramento</h1><p className="text-muted">Disponibilidade dos serviços e operação dos estabelecimentos</p></div></PageHeader>
        <div className="mon-toolbar"><span>Última atualização: {data(dados?.atualizado)} · Consulta a cada 30 segundos</span><button className="btn btn-secondary" disabled={ocupado} onClick={consultar}><FiRefreshCw size={16}/>{ocupado ? 'Atualizando...' : 'Atualizar'}</button></div>
        {erro && <div className="mon-aviso" role="alert"><FiAlertCircle/>{erro}</div>}
        <h2>Disponibilidade dos serviços</h2>
        <div className="mon-grid mon-servicos">{[[FiServer,'Servidor da aplicação',servicos.api,'Operacional','Falha na consulta'],[FiDatabase,'Banco de dados',servicos.banco,'Conectado','Indisponível']].map(([Icon,t,v,sim,nao])=><section className="mon-card" key={t}><Icon size={22}/><h3>{t}</h3><span className={`mon-status ${v===true?'ok':v===false?'falha':''}`}>{v===true?sim:v===false?nao:'Não verificado'}</span>{t==='Servidor da aplicação' && servicos.tempo!==null && <small>Tempo da consulta: {servicos.tempo} ms</small>}</section>)}</div>
        <section className="mon-card mon-filtros"><label>Buscar estabelecimento<div className="mon-busca"><FiSearch/><input value={busca} onChange={e=>setBusca(e.target.value)} placeholder="Nome do estabelecimento"/></div></label><label>Estabelecimento<select value={est} onChange={e=>setEst(e.target.value)}><option value="">Todos</option>{todos.map(e=><option key={e.id} value={e.id}>{e.nome}</option>)}</select></label><label>Situação<select value={situacao} onChange={e=>setSituacao(e.target.value)}><option value="">Todas</option>{[...new Set(todos.map(e=>e.status))].map(s=><option key={s} value={s}>{s}</option>)}</select></label><button className="btn btn-secondary" disabled={!busca&&!est&&!situacao} onClick={()=>{setBusca('');setEst('');setSituacao('');}}>Limpar filtros</button></section>
        <h2>Operação em andamento</h2><div className="mon-grid mon-indicadores">{[[FiActivity,'Estabelecimentos ativos',linhas.filter(e=>e.status==='ativo').length],[FiClipboard,'Comandas abertas',soma('abertas')],[FiClock,'Pedidos em andamento',soma('andamento')]].map(([Icon,t,v])=><section className="mon-card" key={t}><Icon size={22}/><strong>{dados?numero(v):'—'}</strong><small>{t}</small></section>)}</div>
        <section className="mon-card"><h2>Alertas operacionais</h2>{!dados?<p>Dados ainda não disponíveis.</p>:!alertas.length?<div className="mon-normal"><FiCheckCircle/> Nenhum alerta nos estabelecimentos selecionados.</div>:alertas.map(e=><div className="mon-aviso" key={e.id}><FiAlertCircle/><div><strong>{e.nome}</strong>{Number(e.atrasados)>0&&<p>{numero(e.atrasados)} pedido(s) pronto(s) aguardando entrega há pelo menos 5 minutos.</p>}{Number(e.antigas)>0&&<p>{numero(e.antigas)} comanda(s) aberta(s) há pelo menos 2 horas.</p>}</div></div>)}</section>
        <section className="mon-card"><h2>Operação por estabelecimento</h2>{!linhas.length?<div className="mon-vazio"><FiSearch size={28}/><strong>{dados?'Nenhum estabelecimento encontrado':'Aguardando dados da operação'}</strong></div>:linhas.map(e=><div className="mon-est" key={e.id}><button type="button" className="mon-est-botao" aria-expanded={expandido===e.id} onClick={()=>setExpandido(v=>v===e.id?null:e.id)}><div><strong>{e.nome}</strong><small>{numero(e.abertas)} comandas abertas · {numero(e.andamento)} pedidos em andamento</small></div><span className={`mon-status ${e.status==='ativo'?'ok':''}`}>{e.status}</span><span>{expandido===e.id?'−':'+'}</span></button>{expandido===e.id&&<div className="mon-detalhes"><span>Última atividade de comanda: {data(e.ultima_atividade)}</span><span>Comandas abertas há 2 horas ou mais: {numero(e.antigas)}</span><span>Pedidos aguardando entrega há 5 minutos ou mais: {numero(e.atrasados)}</span></div>}</div>)}</section>
    </div>;
}
