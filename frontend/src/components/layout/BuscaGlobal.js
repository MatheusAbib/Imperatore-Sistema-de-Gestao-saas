import React, { useEffect, useState } from 'react';
import { FiSearch, FiPackage, FiBox, FiLayers, FiTruck } from 'react-icons/fi';
import BuscaGlobalModal from '../modals/Header/BuscaGlobalModal';
import { produtosService, ingredientesService, lotesService, fornecedoresService } from '../../services/dominios';
import '../../assets/css/BuscaGlobal.css';
const grupos = [
    ['produtos','Produtos',FiPackage,produtosService,'/produtos?arquivados=1'],
    ['ingredientes','Insumos',FiBox,ingredientesService,'/ingredientes?arquivados=1'],
    ['lotes','Lotes',FiLayers,lotesService,'/lotes'],
    ['fornecedores','Fornecedores',FiTruck,fornecedoresService,'/fornecedores']
];
const normal = v => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export default function BuscaGlobal({ onSelecionar, compacto, desktop }) {
    const [aberto,setAberto] = useState(false);
    const [busca,setBusca] = useState('');
    const [dados,setDados] = useState([]);
    const [estado,setEstado] = useState('carregando');
    const [indice,setIndice] = useState(0);
    const abrir = () => {setBusca('');setIndice(0);setAberto(true);};
    useEffect(() => {if (!desktop) return; const tecla = e => {if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !document.querySelector('.imp-modal-overlay')) {e.preventDefault(); if (window.innerWidth >= 992) abrir(); else document.querySelector('.bg-mobile')?.click();}};window.addEventListener('keydown',tecla);return()=>window.removeEventListener('keydown',tecla);},[desktop]);
    useEffect(() => {if (!aberto) return; let ativo=true;setEstado('carregando');setDados([]);Promise.allSettled(grupos.map(async ([tipo,, ,api,rota]) => {const r=await api.get(rota);return (Array.isArray(r.data)?r.data:[]).map(item=>({...item,tipo}));})).then(r=>{if(!ativo)return;setDados(r.flatMap(x=>x.status==='fulfilled'?x.value:[]));setEstado(r.some(x=>x.status==='rejected')?'parcial':'pronto');});return()=>{ativo=false;};},[aberto]);
    const termos=normal(busca).trim().split(/\s+/).filter(Boolean);
    const resultados=termos.length?grupos.flatMap(([tipo])=>dados.filter(x=>x.tipo===tipo && termos.every(t=>normal([x.nome,x.lote,x.ingrediente_nome,x.categoria,x.codigo_interno,x.documento,x.email,x.telefone,x.fornecedor_nome].join(' ')).includes(t))).slice(0,8)):[];
    const selecionar = item => {setAberto(false);onSelecionar?.(item);};
    const titulo = x => x.tipo==='lotes' ? `${x.lote || 'Sem identificação'} — ${x.ingrediente_nome || 'Insumo'}` : x.nome;
    return <><button type="button" className={`bg-trigger ${compacto?'bg-mobile':'bg-desktop'}`} title="Buscar registros (Ctrl + K)" aria-label="Busca global" onClick={abrir}><FiSearch size={19}/>{!compacto&&<><span>Buscar registros</span><kbd>Ctrl K</kbd></>}</button>{aberto && <BuscaGlobalModal busca={busca} setBusca={setBusca} indice={indice} setIndice={setIndice} resultados={resultados} grupos={grupos} termos={termos} estado={estado} selecionar={selecionar} titulo={titulo} onClose={()=>setAberto(false)}/>}</>;
}
