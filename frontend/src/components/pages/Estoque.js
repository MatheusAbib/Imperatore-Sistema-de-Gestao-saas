import useFiltroPersistente from '../../utils/useFiltroPersistente';
import { SkeletonTable, SkeletonFilters, SkeletonGroup } from '../ui/Skeleton';
import React, { useState, useEffect, useCallback } from 'react';
import { FiBox, FiPackage, FiActivity, FiTruck } from 'react-icons/fi';
import { PageHeader, Button } from '../ui';
import { ingredientesService, lotesService } from '../../services/dominios';
import Ingredientes from './Ingredientes';
import Lotes from './Lotes';
import Movimentacoes from './Movimentacoes';
import Fornecedores from './Fornecedores';
import '../../assets/css/Estoque.css';

export default function Estoque({ onProduto, destinoBusca }) {
    const [aba,setAba] = useState(destinoBusca?.tipo || 'ingredientes');
    const [ingredientes,setIngredientes] = useState([]);
    const [lotes,setLotes] = useState([]);
    const [filtro,setFiltro] = useFiltroPersistente('lotes-insumo');
    const [loteAlvo,setLoteAlvo] = useState(destinoBusca?.tipo === "lotes" ? destinoBusca.id : null);
    const [alvoBusca,setAlvoBusca] = useState(destinoBusca);
    useEffect(() => { if (destinoBusca?.tipo === "lotes") setFiltro(String(destinoBusca.ingrediente_id)); }, [destinoBusca, setFiltro]);
    const [repor,setRepor] = useState(false);
    const reposicao = id => {setFiltro(String(id));setLoteAlvo(null);setRepor(true);setAba('lotes');};
    const navegarLote = (ingredienteId,loteId) => {setFiltro(String(ingredienteId));setLoteAlvo(loteId);setAba('lotes');};
    const [estado,setEstado] = useState('carregando');
    const recarregar = useCallback(async () => {
        try { const [i,l] = await Promise.all([ingredientesService.get('/ingredientes'),lotesService.get('/lotes')]); setIngredientes(i.data);setLotes(l.data);setEstado('pronto'); }
        catch { setEstado('erro'); }
    },[]);
    useEffect(() => { recarregar();window.addEventListener('reloadData',recarregar);return () => window.removeEventListener('reloadData',recarregar); },[recarregar]);
    useEffect(() => {
        if (estado !== 'pronto' || !filtro) return;

        const existe = ingredientes.some(
            i => String(i.id) === String(filtro)
        );

        if (!existe) {
            setFiltro('');
            setLoteAlvo(null);
            setRepor(false);
        }
    }, [ingredientes, estado, filtro, setFiltro]);

    const abas = [{id:'ingredientes',nome:'Insumos',Icon:FiBox},{id:'lotes',nome:'Lotes',Icon:FiPackage},{id:'movimentos',nome:'Movimentações',Icon:FiActivity},{id:'fornecedores',nome:'Fornecedores',Icon:FiTruck}];
    return <div className="est-page"><PageHeader><div><h1>Estoque</h1><p>Gerencie insumos, entradas e validades em um único lugar.</p></div></PageHeader>
        <div className="est-tabs" aria-label="Áreas do estoque">{abas.map(({id,nome,Icon}) => <button type="button" key={id} aria-pressed={aba === id} className={aba === id ? 'active' : ''} onClick={() => {setAlvoBusca(null);setAba(id);setLoteAlvo(null);setRepor(false);}}><Icon size={18}/>{nome}</button>)}</div>
        {estado === 'carregando' ? <div className="imp-sk-stack" role="status" aria-label="Carregando estoque">{aba !== 'ingredientes' && <SkeletonGroup count={4}/>}<SkeletonFilters/><SkeletonTable columns={7}/></div> : estado === 'erro' ? <div className="est-error"><p>Não foi possível carregar o estoque.</p><Button className="btn btn-secondary" onClick={recarregar}>Tentar novamente</Button></div> : aba === 'ingredientes' ? <Ingredientes buscaInicial={alvoBusca?.tipo === "ingredientes" ? alvoBusca.id : null} onRepor={reposicao} lotes={lotes} onLote={navegarLote} onProduto={onProduto}/> : aba === 'fornecedores' ? <Fornecedores buscaInicial={alvoBusca?.tipo === "fornecedores" ? alvoBusca.id : null}/> : aba === 'movimentos' ? <Movimentacoes/> : <Lotes buscaInicial={alvoBusca?.tipo === "lotes" ? alvoBusca.id : null} repor={repor} limparReposicao={()=>setRepor(false)} loteAlvo={loteAlvo} limparLoteAlvo={()=>setLoteAlvo(null)} key={aba} lotes={lotes} ingredientes={ingredientes} filtroIngrediente={filtro} setFiltroIngrediente={setFiltro} recarregar={recarregar}/>}
    </div>;
}
