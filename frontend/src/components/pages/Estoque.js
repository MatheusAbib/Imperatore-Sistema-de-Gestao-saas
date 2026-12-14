import { SkeletonTable, SkeletonFilters, SkeletonGroup } from '../ui/Skeleton';
import React, { useState, useEffect, useCallback } from 'react';
import { FiBox, FiPackage } from 'react-icons/fi';
import { PageHeader, Button } from '../ui';
import { ingredientesService, lotesService } from '../../services/dominios';
import Ingredientes from './Ingredientes';
import Lotes from './Lotes';
import '../../assets/css/Estoque.css';

export default function Estoque({ onProduto }) {
    const [aba,setAba] = useState('ingredientes');
    const [ingredientes,setIngredientes] = useState([]);
    const [lotes,setLotes] = useState([]);
    const [filtro,setFiltro] = useState('');
    const [loteAlvo,setLoteAlvo] = useState(null);
    const navegarLote = (ingredienteId,loteId) => {setFiltro(String(ingredienteId));setLoteAlvo(loteId);setAba('lotes');};
    const [estado,setEstado] = useState('carregando');
    const recarregar = useCallback(async () => {
        try { const [i,l] = await Promise.all([ingredientesService.get('/ingredientes'),lotesService.get('/lotes')]); setIngredientes(i.data);setLotes(l.data);setEstado('pronto'); }
        catch { setEstado('erro'); }
    },[]);
    useEffect(() => { recarregar();window.addEventListener('reloadData',recarregar);return () => window.removeEventListener('reloadData',recarregar); },[recarregar]);
    const abas = [{id:'ingredientes',nome:'Ingredientes',Icon:FiBox},{id:'lotes',nome:'Lotes',Icon:FiPackage}];
    return <div className="est-page"><PageHeader><div><h1>Estoque</h1><p>Gerencie ingredientes, entradas e validades em um único lugar.</p></div></PageHeader>
        <div className="est-tabs" aria-label="Áreas do estoque">{abas.map(({id,nome,Icon}) => <button type="button" key={id} aria-pressed={aba === id} className={aba === id ? 'active' : ''} onClick={() => {setAba(id);setFiltro('');setLoteAlvo(null);}}><Icon size={18}/>{nome}</button>)}</div>
        {estado === 'carregando' ? <div className="imp-sk-stack" role="status" aria-label="Carregando estoque">{aba !== 'ingredientes' && <SkeletonGroup count={4}/>}<SkeletonFilters/><SkeletonTable columns={7}/></div> : estado === 'erro' ? <div className="est-error"><p>Não foi possível carregar o estoque.</p><Button className="btn btn-secondary" onClick={recarregar}>Tentar novamente</Button></div> : aba === 'ingredientes' ? <Ingredientes lotes={lotes} onLote={navegarLote} onProduto={onProduto}/> : <Lotes loteAlvo={loteAlvo} limparLoteAlvo={()=>setLoteAlvo(null)} key={aba} lotes={lotes} ingredientes={ingredientes} filtroIngrediente={filtro} setFiltroIngrediente={setFiltro} recarregar={recarregar}/>}
    </div>;
}
