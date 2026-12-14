import { SkeletonAdmin } from '../ui/Skeleton';
import React, { useEffect, useState, useRef } from 'react';
import { FiCalendar, FiAlertCircle, FiBarChart2, FiRefreshCw, FiDownload, FiChevronDown, FiFileText, FiGrid, FiServer, FiUsers, FiPackage, FiLayers, FiBox, FiClipboard, FiShoppingBag, FiUserPlus } from 'react-icons/fi';
import { adminService } from '../../services/dominios';
import { PageHeader } from '../ui';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import * as XLSX from 'xlsx';
import { gerarRelatorioPDF, dataBR } from '../../utils/relatorioPDF';
import { useAuth } from '../../context/AuthContext';
import '../../assets/css/AdminPainel.css';
import { toast } from 'react-toastify';

const cores = ['#b85a3a','#b88b4a','#56805c','#557b91','#8a6b8c'];
const dataLocal = d => new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
const numero = v => Number(v || 0).toLocaleString('pt-BR');
const labels = {estabelecimentos:'Estabelecimentos',usuarios:'Usuários cadastrados',produtos:'Produtos',ingredientes:'Ingredientes',lotes:'Lotes',comandas:'Comandas abertas no período',pedidos:'Pedidos criados no período',novos:'Novos usuários no período'};
function EstadoPainel({ icone: Icon, titulo, descricao, acao, textoAcao, carregando = false }) {
    return (
        <section className="ap-estado">
            <div className={`ap-estado-icone ${carregando ? 'ap-estado-carregando' : ''}`}>
                <Icon size={28} />
            </div>
            <h3>{titulo}</h3>
            <p>{descricao}</p>
            {acao && (
                <button type="button" className="btn btn-primary" onClick={acao}>
                    {textoAcao}
                </button>
            )}
        </section>
    );
}
function Grafico({titulo, dados, pizza=false, chave='nome'}) {
    return <section className="ap-card"><h2>{titulo}</h2>{dados.length ? <ResponsiveContainer width="100%" height={245}>{pizza ? <PieChart><Pie data={dados} dataKey="value" nameKey="name" innerRadius={48} outerRadius={82} label>{dados.map((d,i)=><Cell key={d.name} fill={cores[i%cores.length]}/>)}</Pie><Tooltip/></PieChart> : <BarChart data={dados}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey={chave} tick={{fontSize:10}}/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="total" name="Comandas" fill={cores[0]} radius={[4,4,0,0]}/></BarChart>}</ResponsiveContainer>:<EstadoPainel icone={FiBarChart2} titulo="Sem registros no período" descricao="Não há informações disponíveis para os filtros selecionados."/>}{pizza && <div className="ap-legend">{dados.map((d,i)=><span key={d.name}><i style={{background:cores[i%cores.length]}}/>{d.name}: {numero(d.value)}</span>)}</div>}</section>;
}
export default function Admin() {
    const { usuario } = useAuth();
    const [periodo,setPeriodo]=useState('todos');
    const [inicio,setInicio]=useState(''); const [fim,setFim]=useState('');
    const [est,setEst]=useState('');
    const [lista,setLista]=useState([]); const [dados,setDados]=useState(null);
    const [erro,setErro]=useState(''); const [loading,setLoading]=useState(true); const [rev,setRev]=useState(0);
    useEffect(()=>{let ativo=true; adminService.get('/admin/estabelecimentos').then(r=>{if(ativo)setLista(r.data);}).catch(()=>{if(ativo)setErro('Não foi possível carregar estabelecimentos.');}); return ()=>{ativo=false;};},[rev]);
    useEffect(()=>{let ativo=true; const params={estabelecimento:est}; const hoje=new Date(); if(periodo==='personalizado'){params.inicio=inicio;params.fim=fim;} else if(periodo!=='todos'){const d=new Date();d.setDate(d.getDate()-Number(periodo)+1);params.inicio=dataLocal(d);params.fim=dataLocal(hoje);} setDados(null);setErro('');setLoading(true); if(periodo==='personalizado' && (!inicio || !fim || inicio>fim)){setLoading(false);return ()=>{ativo=false;};} adminService.get('/admin/painel',{params}).then(r=>{if(ativo)setDados(r.data);}).catch(()=>{if(ativo)setErro('Não foi possível consultar os indicadores.');}).finally(()=>{if(ativo)setLoading(false);});return ()=>{ativo=false;};},[periodo,inicio,fim,est,rev]);
    const [exportacaoAberta,setExportacaoAberta]=useState(false);
    const exportacaoRef=useRef(null);
    useEffect(()=>{
        const fechar=e=>{if(!exportacaoRef.current?.contains(e.target))setExportacaoAberta(false);};
        const teclado=e=>{if(e.key==='Escape')setExportacaoAberta(false);};
        document.addEventListener('pointerdown',fechar);
        document.addEventListener('keydown',teclado);
        return ()=>{document.removeEventListener('pointerdown',fechar);document.removeEventListener('keydown',teclado);};
    },[]);
    useEffect(()=>{setExportacaoAberta(false);},[periodo,inicio,fim,est,rev]);
    const limpar=()=>{setPeriodo('todos');setInicio('');setFim('');setEst('');};
    const linhas=dados ? dados.operacao:[];
    const exportar=tipo=>{if(!dados)return; const resumo=Object.entries(dados.stats).map(([k,v])=>({Indicador:labels[k],Valor:Number(v)})); const filtro=[{Periodo:periodo==='personalizado'?`${inicio} a ${fim}`:periodo==='todos'?'Todo o histórico':`Últimos ${periodo} dias`,Estabelecimento:lista.find(e=>String(e.id)===est)?.nome||'Todos'}]; if(tipo==='excel'){const wb=XLSX.utils.book_new();[['Filtros',filtro],['Indicadores',resumo],['Operação atual',linhas],['Evolução',dados.evolucao],['Perfis',dados.usuarios],['Planos',dados.planos],['Ranking',dados.ranking]].forEach(([n,r])=>XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(r),n));XLSX.writeFile(wb,'imperatore-administrativo.xlsx');}else{gerarRelatorioPDF({titulo:'Relatório administrativo',usuario,estabelecimento:filtro[0].Estabelecimento,periodo:periodo==='personalizado'?`${dataBR(inicio)} a ${dataBR(fim)}`:periodo==='1'?'Hoje':filtro[0].Periodo,secoes:[
        {titulo:'Estrutura da plataforma',indicadores:resumo.slice(0,5).map(r=>[r.Indicador,numero(r.Valor)]),nota:'Totais cadastrais atuais.'},
        {titulo:'Utilização da plataforma',indicadores:resumo.slice(5).map(r=>[r.Indicador,numero(r.Valor)])},
        {titulo:'Operação atual por estabelecimento',colunas:['Estabelecimento','Situação','Usuários','Comandas abertas','Comandas fechadas','Pedidos em andamento','Última atividade'],linhas:linhas.map(e=>[e.nome,e.status,numero(e.usuarios),numero(e.abertas),numero(e.fechadas),numero(e.andamento),e.ultima_atividade?new Date(e.ultima_atividade).toLocaleString('pt-BR'):'—']),nota:'Posição operacional atual, independente do período selecionado.'},
        {titulo:'Comandas por dia',colunas:['Data','Comandas'],linhas:dados.evolucao.map(e=>[dataBR(e.dia),numero(e.total)])},
        {titulo:'Estabelecimentos mais ativos',colunas:['Estabelecimento','Comandas'],linhas:dados.ranking.map(e=>[e.nome,numero(e.total)])},
        {titulo:'Perfis de usuários',colunas:['Perfil','Usuários'],linhas:dados.usuarios.map(e=>[e.name,numero(e.value)])},
        {titulo:'Planos cadastrados',colunas:['Plano','Quantidade'],linhas:dados.planos.map(e=>[e.name,numero(e.value)])}
    ]}).then(()=>toast.success('PDF gerado com sucesso!')).catch(e=>{console.error(e);toast.error('Não foi possível gerar o PDF.');});}};
    return <div className="ap-page"><PageHeader><div><h1>Painel administrativo</h1><p className="text-muted">Gestão e utilização da plataforma</p></div><div className="ap-export-menu" ref={exportacaoRef}><button type="button" className="btn btn-primary" disabled={loading || !!erro || !dados} aria-expanded={exportacaoAberta} onClick={()=>setExportacaoAberta(v=>!v)}><FiDownload size={17}/> Exportar relatório <FiChevronDown size={15}/></button>{exportacaoAberta && !loading && !erro && dados && <div className="ap-export-opcoes"><button type="button" onClick={()=>{setExportacaoAberta(false);exportar('pdf');}}><FiFileText size={20}/><span><strong>Exportar PDF</strong><small>Documento consolidado</small></span></button><button type="button" onClick={()=>{setExportacaoAberta(false);exportar('excel');}}><FiGrid size={20}/><span><strong>Exportar Excel</strong><small>Planilha de indicadores</small></span></button></div>}</div></PageHeader><div className="ap-card ap-filtros"><label>Período<select value={periodo} onChange={e=>setPeriodo(e.target.value)}>{[['1','Hoje'],['7','Últimos 7 dias'],['30','Últimos 30 dias'],['90','Últimos 90 dias'],['todos','Todo o histórico'],['personalizado','Personalizado']].map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>{periodo==='personalizado'&&<><label>Início<input type="date" value={inicio} onChange={e=>setInicio(e.target.value)}/></label><label>Fim<input type="date" value={fim} onChange={e=>setFim(e.target.value)}/></label></>}<label>Estabelecimento<select value={est} onChange={e=>setEst(e.target.value)}><option value="">Todos</option>{lista.map(e=><option key={e.id} value={e.id}>{e.nome}</option>)}</select></label><button className="btn btn-secondary" onClick={limpar} disabled={periodo==="todos" && !est}>Limpar filtros</button><button className="btn btn-primary" onClick={()=>setRev(v=>v+1)}>Atualizar</button></div>{loading?<SkeletonAdmin/>:erro?<EstadoPainel icone={FiAlertCircle} titulo="Não foi possível carregar os dados" descricao={erro} acao={()=>setRev(v=>v+1)} textoAcao={<><FiRefreshCw size={15}/> Tentar novamente</>}/>:!dados?<EstadoPainel icone={FiCalendar} titulo="Selecione um período" descricao="Informe um intervalo válido de datas para visualizar os indicadores e gráficos da plataforma." acao={()=>setPeriodo('30')} textoAcao={<><FiCalendar size={15}/> Utilizar últimos 30 dias</>}/>:<>{[['Estrutura da plataforma','Totais cadastrais atuais', [['estabelecimentos',FiServer],['usuarios',FiUsers],['produtos',FiPackage],['ingredientes',FiLayers],['lotes',FiBox]]],['Utilização da plataforma',periodo==='todos'?'Todo o histórico':periodo==='personalizado'?`${inicio} a ${fim}`:periodo==='1'?'Hoje':`Últimos ${periodo} dias`,[['comandas',FiClipboard],['pedidos',FiShoppingBag],['novos',FiUserPlus]]]].map(([titulo,sub,itens],grupo)=><section className="ap-indicadores" key={titulo}><div className="ap-indicadores-titulo"><h2>{titulo}</h2><small>{sub}</small></div><div className={`ap-indicadores-grid ap-grupo-${grupo}`}>{itens.map(([k,Icon],i)=><article className={`ap-indicador ap-tom-${i}`} key={k}><div className="ap-indicador-top"><span className="ap-indicador-icon"><Icon size={21}/></span><span>{labels[k]}</span></div><strong>{numero(dados.stats[k])}</strong></article>)}</div></section>)}<div className="ap-charts"><Grafico titulo="Comandas por dia" dados={dados.evolucao} chave="dia"/><Grafico titulo="Estabelecimentos mais ativos" dados={dados.ranking}/><Grafico titulo="Perfis de usuários" dados={dados.usuarios} pizza/><Grafico titulo="Planos cadastrados" dados={dados.planos} pizza/></div></>}</div>;
}
