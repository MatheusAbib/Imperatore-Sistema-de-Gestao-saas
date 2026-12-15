import '../../../assets/css/Vinculos.css';
import SeletorPesquisavel from '../../ui/SeletorPesquisavel';
import React, { useEffect, useState } from 'react';
import { FiX, FiPlus, FiTrash2 } from 'react-icons/fi';
import { Button, FormField, Modal, ModalHeader, ModalBody, ModalClose } from '../../ui';
import ModalForm from '../../ui/ModalForm';
import { fornecedoresService, lotesService } from '../../../services/dominios';
import { toast } from 'react-toastify';
import '../../../assets/css/DetalhesCatalogo.css';

const data = v => String(v || '').slice(0,10);
const novo = () => ({ingrediente_id:'',quantidade:'',lote:'',data_compra:'',data_validade:'',data_recebimento:new Date().toLocaleDateString('sv-SE'),custo_unitario:'',fornecedor_id:'',observacoes:''});
export default function RecebimentoModal({ ingredientes, editar, onClose, onSaved }) {
    const [linhas,setLinhas] = useState(()=>editar?[{...editar,data_compra:data(editar.data_compra),data_validade:data(editar.data_validade),data_recebimento:data(editar.data_recebimento)}]:[novo()]);
    const [fornecedores,setFornecedores] = useState([]);
    const [erro,setErro] = useState(false);
    const [ocupado,setOcupado] = useState(false);
    useEffect(()=>{let ativo=true; fornecedoresService.get('/fornecedores').then(r=>{if(ativo)setFornecedores(r.data.filter(f=>!f.arquivado_em || String(f.id)===String(editar?.fornecedor_id)));}).catch(()=>{if(ativo)setErro(true);});return()=>{ativo=false;};},[editar]);
    const alterar = (i,k,v) => setLinhas(ant=>ant.map((l,j)=>j!==i?l:{...l,[k]:v,...(k==='ingrediente_id'&&!editar?{custo_unitario:ingredientes.find(a=>String(a.id)===String(v))?.custo_medio ?? ''}:{}),...(k==='fornecedor_id'?{fornecedor:''}:{})}));
    const valido = linhas.every(l=>(editar || Number(l.quantidade)>0) && l.lote.trim() && l.data_validade && l.custo_unitario!=='' && l.custo_unitario!=null && Number(l.custo_unitario)>=0);
    const salvar = async e => {
        e.preventDefault(); if(ocupado || !valido)return;
        setOcupado(true);
        try {
            if(editar)await lotesService.put('/lotes/'+editar.id,{
    ...linhas[0],
    ingrediente_id: linhas[0].ingrediente_id || null
});
            else await lotesService.post('/lotes',{lotes:linhas});
            toast.success(editar?'Lote atualizado':'Recebimento registrado');
            onClose(); await onSaved();
        } catch(e){toast.error(e.response?.data?.mensagem || 'Não foi possível concluir a operação');} finally{setOcupado(false);}
    };
    return <Modal className="modal modal-large imp-catalog-detail" onClose={()=>!ocupado&&onClose()}><ModalHeader><h3>{editar?'Editar lote':'Receber múltiplos lotes'}</h3><ModalClose onClick={()=>!ocupado&&onClose()}><FiX size={20}/></ModalClose></ModalHeader><ModalBody><ModalForm onSubmit={salvar}>
        {editar&&<p className="prd-note">Você pode alterar o insumo vinculado sem modificar o saldo ou excluir o histórico de movimentações.</p>}
        {linhas.map((l,i)=><section key={i} style={{border:'1px solid var(--border-color)',borderRadius:8,padding:16,marginBottom:16}}><div className="est-toolbar"><h4 className="imp-catalog-name">{editar?(editar.lote || `Lote #${editar.id}`):`Lote ${i+1}`}</h4>{!editar&&linhas.length>1&&<button type="button" className="btn-icon btn-delete" aria-label="Remover lote" onClick={()=>setLinhas(a=>a.filter((_,j)=>j!==i))}><FiTrash2 size={16}/></button>}</div>
        <FormField className="form-group">
    <label>Insumo vinculado</label>
    <SeletorPesquisavel
        value={l.ingrediente_id || ''}
        onChange={v => alterar(i,'ingrediente_id',v)}
        placeholder="Sem insumo vinculado"
        buscaPlaceholder="Buscar insumo..."
        opcoes={[
            {value:'',label:'Sem insumo vinculado'},
            ...ingredientes
                .filter(a => !a.arquivado_em || String(a.id) === String(editar?.ingrediente_id))
                .map(a => ({
                    value:a.id,
                    label:a.nome,
                    descricao:a.unidade
                }))
        ]}
    />
    {l.ingrediente_id && (
    <div className="lote-desvinculo-acoes">
        <button
            type="button"
            className="lote-desvinculo-btn"
            onClick={() => alterar(i,'ingrediente_id','')}
        >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 17H7a5 5 0 0 1 0-10h2M15 7h2a5 5 0 0 1 0 10h-2M10 12h4M3 3l18 18"/>
            </svg>
            Desvincular insumo
        </button>
    </div>
)}
    {editar && String(editar.ingrediente_id || '') !== String(l.ingrediente_id || '') && (
        <small className="lote-desvinculo-aviso">
            O saldo atual será transferido para o insumo selecionado, ou ficará sem vínculo. O histórico será preservado.
        </small>
    )}
</FormField>
{!editar && (<FormField className="form-group"><label>Quantidade *</label><input required type="number" min="0.0001" step="any" placeholder="Ex: 10" value={l.quantidade} onChange={e=>alterar(i,'quantidade',e.target.value)}/></FormField>)}
        {[[ 'lote','Identificador do lote','Ex: LOTE001','text',true],['data_compra','Data de compra','','date',false],['data_validade','Data de validade','','date',true],['data_recebimento','Data de recebimento','','date',false],['custo_unitario','Custo unitário (R$)','Ex: 15.90','number',true]].map(([k,label,placeholder,type,required])=><FormField className="form-group" key={k}><label htmlFor={`receb-${i}-${k}`}>{label}{required?' *':''}</label><input id={`receb-${i}-${k}`} type={type} required={required} placeholder={placeholder} maxLength={k==='lote'?100:undefined} min={type==='number'?0:undefined} step={type==='number'?'any':undefined} value={l[k]??''} onChange={e=>alterar(i,k,e.target.value)}/></FormField>)}
        <FormField className="form-group"><label>Fornecedor</label><select value={l.fornecedor_id||''} onChange={e=>alterar(i,'fornecedor_id',e.target.value)}><option value="">Sem fornecedor vinculado</option>{fornecedores.map(f=><option key={f.id} value={f.id}>{f.nome}{f.arquivado_em?' (arquivado)':''}</option>)}</select>{erro&&<small>Não foi possível carregar fornecedores.</small>}</FormField>
        <FormField className="form-group"><label>Observações</label><textarea placeholder="Ex: Informações sobre o recebimento" maxLength={500} value={l.observacoes||''} onChange={e=>alterar(i,'observacoes',e.target.value)}/></FormField></section>)}
        {!editar&&<Button type="button" className="btn btn-secondary" disabled={ocupado||linhas.length>=50} onClick={()=>setLinhas(a=>[...a,novo()])}><FiPlus size={16}/> Adicionar lote</Button>}
        <div className="imp-form-actions"><Button type="button" className="btn btn-secondary" disabled={ocupado} onClick={onClose}>Cancelar</Button><Button type="submit" className="btn btn-success" disabled={ocupado||!valido||erro}>{ocupado?'Salvando...':editar?'Atualizar':'Registrar recebimento'}</Button></div>
    </ModalForm></ModalBody></Modal>;
}
