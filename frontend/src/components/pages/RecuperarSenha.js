import React, { useState, useRef } from 'react';
import { FiX, FiMail, FiLock, FiCheck, FiLoader } from 'react-icons/fi';
import NovaSenha, { senhaValida } from '../ui/NovaSenha';
import api from '../../services/api';
import Modal from '../ui/Modal';
import ModalHeader from '../ui/ModalHeader';
import ModalBody from '../ui/ModalBody';
import ModalFooter from '../ui/ModalFooter';
import ModalClose from '../ui/ModalClose';
import Button from '../ui/Button';
import '../../assets/css/RecuperarSenha.css';

export default function RecuperarSenha({ emailInicial='', token, onClose }) {
    const [email,setEmail]=useState(emailInicial), [senha,setSenha]=useState(''), [confirmacao,setConfirmacao]=useState(''), [busy,setBusy]=useState(false), [erro,setErro]=useState(''), [sucesso,setSucesso]=useState('');
    const pending=useRef(false);
    const valido=token ? senhaValida(senha, confirmacao) : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    const voltar=()=>{ if(pending.current) return; onClose?.(); };
    const enviar=async e=>{e.preventDefault();if(pending.current||!valido)return;setErro('');pending.current=true;setBusy(true);try{const r=await api.post(token?'/auth/redefinir-senha':'/auth/recuperar-senha',token?{token,senha}:{email:email.trim()});setSucesso(r.data.mensagem);}catch(e){setErro(e.response?.data?.mensagem||'Não foi possível concluir a solicitação.');}finally{pending.current=false;setBusy(false);}};
    return <Modal className="modal ir-modal" onClose={voltar}>
        <ModalHeader><h3>{token?'Redefinir senha':'Recuperar senha'}</h3><ModalClose disabled={busy} onClick={voltar}><FiX size={20}/></ModalClose></ModalHeader>
        <ModalBody>
            {sucesso ? <div className="ir-success" role="status"><strong>{token?'Senha atualizada':'Solicitação concluída'}</strong><p>{sucesso}</p>{!token&&<p>Confira também a caixa de spam.</p>}</div> : <form id="ir-form" onSubmit={enviar}>
                <p className="ir-description">{token?'Crie uma nova senha para acessar sua conta.':'Informe o e-mail cadastrado para receber o link de recuperação.'}</p>
                {erro&&<p role="alert" className="ir-error">{erro}</p>}
                {token?<NovaSenha id="ir" senha={senha} setSenha={setSenha} confirmacao={confirmacao} setConfirmacao={setConfirmacao} disabled={busy}/>:<div className="form-group"><label htmlFor="ir-email">E-mail</label><input id="ir-email" required type="email" autoComplete="email" placeholder="Seu endereço de e-mail" value={email} disabled={busy} onChange={e=>setEmail(e.target.value)}/></div>}
            </form>}
        </ModalBody>
        <ModalFooter>{sucesso?<Button className="btn btn-primary" onClick={voltar}><FiCheck/> Voltar ao login</Button>:<><Button className="btn btn-secondary" type="button" disabled={busy} onClick={voltar}>Cancelar</Button><Button className={token ? "btn btn-success" : "btn btn-primary"} type="submit" form="ir-form" disabled={busy||!valido}>{busy?<FiLoader className="imp-modal-spinner"/>:token?<FiLock/>:<FiMail/>}{busy?'Aguarde...':token?'Redefinir senha':'Enviar link'}</Button></>}</ModalFooter>
    </Modal>;
}
