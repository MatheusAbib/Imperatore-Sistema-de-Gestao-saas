import React, { useState } from 'react';
import { FiEye, FiEyeOff, FiCheckCircle, FiAlertCircle, FiCircle } from 'react-icons/fi';
import '../../assets/css/RecuperarSenha.css';

export function CampoSenha({ id, label, value, onChange, placeholder, disabled, required = true }) {
    const [visivel, setVisivel] = useState(false);
    return <div className="form-group"><label htmlFor={id}>{label}</label><div className="ir-password"><input id={id} required={required} autoComplete="new-password" type={visivel ? 'text' : 'password'} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} disabled={disabled}/><button type="button" aria-label={visivel ? 'Ocultar senha' : 'Mostrar senha'} aria-pressed={visivel} onClick={() => setVisivel(!visivel)}>{visivel ? <FiEyeOff/> : <FiEye/>}</button></div></div>;
}

export function senhaValida(senha, confirmacao) {
    return senha.length >= 6 && new TextEncoder().encode(senha).length <= 72 && senha === confirmacao;
}

export function ValidacaoSenha({ senha, confirmacao }) {
    const minimo = senha.length >= 6;
    const limite = new TextEncoder().encode(senha).length <= 72;
    const iguais = !!confirmacao && senha === confirmacao;
    return <div className="ir-validation" aria-live="polite"><div className={minimo?'ir-valid':senha?'ir-invalid':'ir-neutral'}>{minimo?<FiCheckCircle/>:senha?<FiAlertCircle/>:<FiCircle/>}<span>Mínimo de 6 caracteres</span></div><div className={iguais?'ir-valid':confirmacao?'ir-invalid':'ir-neutral'}>{iguais?<FiCheckCircle/>:confirmacao?<FiAlertCircle/>:<FiCircle/>}<span>{iguais?'As senhas coincidem':confirmacao?'As senhas não coincidem':'As senhas devem coincidir'}</span></div>{!limite&&<div className="ir-invalid"><FiAlertCircle/><span>A senha excede o limite permitido de 72 bytes.</span></div>}</div>;
}

export default function NovaSenha({ id, senha, setSenha, confirmacao, setConfirmacao, disabled, opcional = false }) {
    return <div className="ir-new-password"><CampoSenha id={`${id}-senha`} label={opcional ? 'Nova senha (opcional)' : 'Nova senha'} value={senha} onChange={setSenha} placeholder="Digite a nova senha" disabled={disabled} required={!opcional}/>{(!opcional || senha || confirmacao) && <><CampoSenha id={`${id}-confirmacao`} label="Confirmar senha" value={confirmacao} onChange={setConfirmacao} placeholder="Repita a nova senha" disabled={disabled}/><ValidacaoSenha senha={senha} confirmacao={confirmacao}/></>}</div>;
}
