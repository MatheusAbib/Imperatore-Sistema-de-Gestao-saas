import React from 'react';
import '../../assets/css/FiltrosVendas.css';
export const inicial = { periodo:'todos', inicio:'', fim:'', categoria:'', produto:'' };
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export function parametros(f) {
    const hoje = new Date(), inicio = new Date(hoje); let fim = hoje;
    if (f.periodo === 'personalizado') { if (!f.inicio || !f.fim || f.inicio > f.fim) return null; return {inicio:f.inicio,fim:f.fim,categoria:f.categoria,produto:f.produto}; }
    if (f.periodo === 'mes') inicio.setDate(1);
    else if (f.periodo === 'anterior') { inicio.setDate(1); inicio.setMonth(inicio.getMonth()-1); fim = new Date(hoje.getFullYear(),hoje.getMonth(),0); }
    else if (f.periodo !== 'todos') inicio.setDate(inicio.getDate()-Number(f.periodo)+1);
    return {...(f.periodo === 'todos' ? {} : {inicio:iso(inicio),fim:iso(fim)}),categoria:f.categoria,produto:f.produto};
}
export default function FiltrosVendas({valor,setValor,produtos}) {
    const alterar = (campo,v) => setValor(a=>({...a,[campo]:v,...(campo==='categoria'?{produto:''}:{})}));
    return <div className="fv-filtros card"><label>Período<select value={valor.periodo} onChange={e=>alterar('periodo',e.target.value)}>{[['todos','Todo o histórico'],['1','Hoje'],['7','Últimos 7 dias'],['30','Últimos 30 dias'],['90','Últimos 90 dias'],['mes','Este mês'],['anterior','Mês anterior'],['personalizado','Personalizado']].map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>{valor.periodo==='personalizado'&&<><label>Início<input type="date" value={valor.inicio} onChange={e=>alterar('inicio',e.target.value)}/></label><label>Fim<input type="date" value={valor.fim} onChange={e=>alterar('fim',e.target.value)}/></label></>}{produtos&&<><label>Categoria<select value={valor.categoria} onChange={e=>alterar('categoria',e.target.value)}><option value="">Todas</option>{[...new Set(produtos.map(p=>p.categoria).filter(Boolean))].sort().map(c=><option key={c}>{c}</option>)}</select></label><label>Produto<select value={valor.produto} onChange={e=>alterar('produto',e.target.value)}><option value="">Todos</option>{produtos.filter(p=>!valor.categoria||p.categoria===valor.categoria).map(p=><option key={p.id} value={p.id}>{p.nome}</option>)}</select></label></>}<button className="btn btn-secondary" disabled={Object.keys(inicial).every(k=>valor[k]===inicial[k])} onClick={()=>setValor({...inicial})}>Limpar filtros</button></div>;
}
