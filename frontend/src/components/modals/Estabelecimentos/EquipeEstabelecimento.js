import NovaSenha, { senhaValida } from '../../ui/NovaSenha';
import React, { useEffect, useState } from 'react';
import { FiEdit2, FiTrash2, FiPlus } from 'react-icons/fi';
import { adminService } from '../../../services/dominios';
import { PERFIS, PERFIS_COM_CORES } from '../../../constants/perfis';
import { Button, DataTable, IconButton } from '../../ui';
import { SkeletonTable } from '../../ui/Skeleton';
import ExcluirUsuarioEstabelecimentoModal from './ExcluirUsuarioEstabelecimentoModal';
import { toast } from 'react-toastify';
import '../../../assets/css/EquipeEstabelecimento.css';

export default function EquipeEstabelecimento({ id, nomeEstabelecimento }) {
    const [usuarios,setUsuarios]=useState([]);
    const [loading,setLoading]=useState(true);
    const [erro,setErro]=useState(false);
    const [busca,setBusca]=useState('');
    const [selecionado,setSelecionado]=useState(null);
    const [form,setForm]=useState(null);
    const [busy,setBusy]=useState(false);
    const label=p=>PERFIS.find(x=>x.valor===p)?.label || p;
    const carregar=async()=>{setLoading(true);setErro(false);try{const r=await adminService.get(`/admin/estabelecimentos/${id}/usuarios`);setUsuarios(r.data);}catch{setErro(true);}finally{setLoading(false);}};
    useEffect(()=>{let ativo=true;setLoading(true);setErro(false);adminService.get(`/admin/estabelecimentos/${id}/usuarios`).then(r=>{if(ativo)setUsuarios(r.data);}).catch(()=>{if(ativo)setErro(true);}).finally(()=>{if(ativo)setLoading(false);});return()=>{ativo=false;};},[id]);
    const abrir=u=>{setSelecionado(u);};
    const cor=p=>PERFIS_COM_CORES.find(x=>x.valor===p)?.cor || '#6c757d';
    const editar=u=>{setForm({id:u?.id,nome:u?.nome||'',email:u?.email||'',perfil:u?.perfil||'atendente',senha:'',confirmacao:''});setSelecionado(null);};
    const salvar=async e=>{e.preventDefault();if(busy||((!form.id||form.senha||form.confirmacao)&&!senhaValida(form.senha,form.confirmacao)))return;setBusy(true);try{const {id:uid,senha,confirmacao,...dados}=form;if(senha)dados.senha=senha;if(uid)await adminService.put(`/admin/usuarios/${uid}`,dados);else await adminService.post('/admin/usuarios',{...dados,estabelecimento_id:id});setForm(null);toast.success('Usuário salvo com sucesso');await carregar();}catch(e){toast.error(e.response?.data?.mensagem||'Erro ao salvar usuário');}finally{setBusy(false);}};
    const remover=async()=>{if(busy)return;setBusy(true);try{await adminService.delete(`/admin/usuarios/${selecionado.id}`);setSelecionado(null);toast.success('Usuário excluído com sucesso');await carregar();}catch{toast.error('Erro ao excluir usuário');}finally{setBusy(false);}};
    const filtrados=usuarios.filter(u=>`${u.nome} ${u.email} ${label(u.perfil)}`.toLowerCase().includes(busca.toLowerCase()));
    return <section className="ae-team">
        {loading?<SkeletonTable/>:erro?<div className="ae-message">Não foi possível carregar a equipe. <Button className="btn btn-secondary" onClick={carregar}>Tentar novamente</Button></div>:<>
        <div className="ae-metrics ae-team-metrics">{['dono','gerente','atendente','cozinha'].map(p=><article key={p}><small>{label(p)}</small><strong>{usuarios.filter(u=>u.perfil===p).length}</strong></article>)}</div>
        <div className="ae-team-tools"><input aria-label="Buscar usuário" placeholder="Buscar usuário..." value={busca} onChange={e=>setBusca(e.target.value)}/><Button className="btn btn-primary" onClick={()=>editar(null)} disabled={!!form}><FiPlus size={16}/>Novo usuário</Button></div>
        {form&&<form className="ae-team-form" onSubmit={salvar}><h4>{form.id?'Editar usuário':'Novo usuário'}</h4>{[['nome','Nome','text'],['email','E-mail','email']].map(([k,n,t])=><label key={k}>{n}<input type={t} placeholder={k === "nome" ? "Digite o nome completo" : k === "email" ? "Digite o e-mail" : "******"} value={form[k]} required onChange={e=>setForm({...form,[k]:e.target.value})}/></label>)}<NovaSenha id="equipe" senha={form.senha} setSenha={senha=>setForm(f=>({...f,senha}))} confirmacao={form.confirmacao} setConfirmacao={confirmacao=>setForm(f=>({...f,confirmacao}))} opcional={!!form.id} disabled={busy}/><label>Perfil<select value={form.perfil} onChange={e=>setForm({...form,perfil:e.target.value})}>{PERFIS.map(p=><option key={p.valor} value={p.valor}>{p.label}</option>)}</select></label><div className="ae-team-actions"><Button type="button" className="btn btn-secondary" disabled={busy} onClick={()=>setForm(null)}>Cancelar</Button><Button type="submit" className="btn btn-success" disabled={busy||!form.nome.trim()||!form.email.trim()||((!form.id||form.senha||form.confirmacao)&&!senhaValida(form.senha,form.confirmacao))}>Salvar</Button></div></form>}
        <DataTable className="table-responsive"><table><thead><tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Ações</th></tr></thead><tbody>{filtrados.map(u=><tr key={u.id}><td>{u.nome}</td><td>{u.email}</td><td><span className="ae-team-badge" style={{color:cor(u.perfil),backgroundColor:cor(u.perfil)+'22'}}>{label(u.perfil)}</span></td><td><div className="ae-team-row-actions"><IconButton className="btn-icon btn-edit" title="Editar usuário" aria-label="Editar usuário" disabled={busy||!!form} onClick={()=>editar(u)}><FiEdit2 size={16}/></IconButton><IconButton className="btn-icon btn-delete" title="Excluir usuário" aria-label="Excluir usuário" disabled={busy||!!form} onClick={()=>abrir(u)}><FiTrash2 size={16}/></IconButton></div></td></tr>)}{!filtrados.length&&<tr><td colSpan={4}>Nenhum usuário encontrado.</td></tr>}</tbody></table></DataTable></>}
                {selecionado && (
            <ExcluirUsuarioEstabelecimentoModal
                modalConfirmacaoUsuario={{
                    ...selecionado,
                    estabelecimento: nomeEstabelecimento
                }}
                setModalConfirmacaoUsuario={valor => {
                    if (!busy) setSelecionado(valor);
                }}
                confirmarExclusaoUsuario={remover}
            />
        )}
    </section>;
}
