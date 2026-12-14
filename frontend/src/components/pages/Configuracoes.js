import React, { useState, useRef } from 'react';
import { FiUser, FiMail, FiLock, FiSave, FiEye, FiEyeOff, FiShield, FiLoader, FiX } from 'react-icons/fi';
import { ValidacaoSenha, senhaValida as validarSenha } from '../ui/NovaSenha';
import { toast } from 'react-toastify';
import { authService } from '../../services/dominios';
import { useAuth } from '../../context/AuthContext';
import { Button, Card, FormField, PageHeader } from '../ui';
import '../../assets/css/Configuracoes.css';

function CampoSenha({ id, label, value, onChange, autoComplete, disabled, placeholder }) {
    const [visivel, setVisivel] = useState(false);

    return (
        <FormField className="form-group cfg-field">
            <label htmlFor={id}>{label}</label>

            <div className="cfg-input">
                <FiLock size={17} />

                <input
                    id={id}
                    type={visivel ? 'text' : 'password'}
                    value={value}
                    onChange={e => onChange(e.target.value)}
                    autoComplete={autoComplete}
                    placeholder={placeholder}
                    required
                    disabled={disabled}
                />

                <button
                    type="button"
                    aria-label={visivel ? `Ocultar ${label.toLowerCase()}` : `Mostrar ${label.toLowerCase()}`}
                    onClick={() => setVisivel(!visivel)}
                >
                    {visivel ? <FiEyeOff /> : <FiEye />}
                </button>
            </div>
        </FormField>
    );
}

function Configuracoes() {
    const { usuario, logout } = useAuth();
    const [nome, setNome] = useState(usuario?.nome || '');
    const [email, setEmail] = useState(usuario?.email || '');
    const [senhaAtual, setSenhaAtual] = useState('');
    const [novaSenha, setNovaSenha] = useState('');
    const [confirmarSenha, setConfirmarSenha] = useState('');
    const [loading, setLoading] = useState('');
    const trava = useRef(false);
    const alterado = nome.trim() !== (usuario?.nome || '') || email.trim() !== (usuario?.email || '');
    const perfilValido = alterado && nome.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    const senhaValida = !!senhaAtual && validarSenha(novaSenha, confirmarSenha);
    const iniciais = (usuario?.nome || '').trim().split(/\s+/).slice(0, 2).map(p => p[0] || '').join('').toUpperCase();

    const atualizarPerfil = async e => {
        e.preventDefault();
        if (!perfilValido || trava.current) return;
        trava.current = true;
        setLoading('perfil');
        try {
            await authService.put('/auth/perfil', { nome: nome.trim(), email: email.trim() });
            localStorage.setItem('usuario', JSON.stringify({ ...usuario, nome: nome.trim(), email: email.trim() }));
            toast.success('Perfil atualizado com sucesso!');
            setTimeout(() => window.location.reload(), 1500);
        } catch (error) {
            toast.error(error.response?.data?.mensagem || 'Erro ao atualizar perfil');
            trava.current = false;
            setLoading('');
        }
    };

    const alterarSenha = async e => {
        e.preventDefault();
        if (!senhaValida || trava.current) return;
        trava.current = true;
        setLoading('senha');
        try {
            await authService.put('/auth/senha', { senha_atual: senhaAtual, nova_senha: novaSenha });
            setSenhaAtual(''); setNovaSenha(''); setConfirmarSenha('');
            toast.success('Senha alterada com sucesso! Faça login novamente.');
            setTimeout(() => logout(), 2000);
        } catch (error) {
            toast.error(error.response?.data?.mensagem || 'Erro ao alterar senha');
            trava.current = false;
            setLoading('');
        }
    };

    return <div className="cfg-page">
        <PageHeader><div><h1>Configurações</h1><p className="text-muted">Gerencie sua conta e suas credenciais de acesso.</p></div></PageHeader>
        <section className="cfg-summary"><div className="cfg-avatar">{iniciais || <FiUser />}</div><div className="cfg-identity"><h2>{usuario?.nome}</h2><p>{usuario?.email}</p></div><span className="cfg-role"><FiShield />{usuario?.perfil}</span></section>
        <div className="cfg-grid">
            <Card className="card cfg-card"><div className="cfg-heading"><span className="cfg-symbol"><FiUser /></span><div><h2>Informações pessoais</h2><p>Atualize seu nome e e-mail de acesso.</p></div></div>
                <form onSubmit={atualizarPerfil} className="cfg-form"><div className="cfg-fields">
                    <FormField className="form-group cfg-field"><label htmlFor="cfg-nome">Nome completo</label><div className="cfg-input"><FiUser /><input id="cfg-nome" value={nome} placeholder="Digite o nome completo" onChange={e => setNome(e.target.value)} autoComplete="name" required disabled={!!loading} /></div></FormField>
                    <FormField className="form-group cfg-field"><label htmlFor="cfg-email">E-mail</label><div className="cfg-input"><FiMail /><input id="cfg-email" type="email" value={email} placeholder="Digite o e-mail" onChange={e => setEmail(e.target.value)} autoComplete="email" required disabled={!!loading} /></div></FormField>
                </div><div className="cfg-actions"><Button type="button" className="btn btn-secondary" disabled={!alterado || !!loading} onClick={() => {setNome(usuario?.nome || ''); setEmail(usuario?.email || '');}}><FiX /> Descartar</Button><Button type="submit" className="btn btn-success" disabled={!perfilValido || !!loading}>{loading === 'perfil' ? <FiLoader className="imp-modal-spinner" /> : <FiSave />}{loading === 'perfil' ? 'Salvando...' : 'Salvar alterações'}</Button></div></form>
            </Card>
            <Card className="card cfg-card"><div className="cfg-heading"><span className="cfg-symbol"><FiLock /></span><div><h2>Segurança</h2><p>Altere a senha utilizada para acessar o sistema.</p></div></div>
                <form onSubmit={alterarSenha} className="cfg-form"><div className="cfg-fields">
                    <CampoSenha id="cfg-atual" label="Senha atual" placeholder="Digite sua senha atual" value={senhaAtual} onChange={setSenhaAtual} autoComplete="current-password" disabled={!!loading} />
                    <CampoSenha id="cfg-nova" label="Nova senha" placeholder="Digite a nova senha" value={novaSenha} onChange={setNovaSenha} autoComplete="new-password" disabled={!!loading} />
                    <CampoSenha id="cfg-confirmar" label="Confirmar nova senha" placeholder="Repita a nova senha" value={confirmarSenha} onChange={setConfirmarSenha} autoComplete="new-password" disabled={!!loading} />
                    <ValidacaoSenha senha={novaSenha} confirmacao={confirmarSenha}/>
                    <p className="cfg-note"><FiShield /> Após alterar a senha, será necessário entrar novamente.</p>
                </div><div className="cfg-actions"><Button type="submit" className="btn btn-success" disabled={!senhaValida || !!loading}>{loading === 'senha' ? <FiLoader className="imp-modal-spinner" /> : <FiLock />}{loading === 'senha' ? 'Alterando...' : 'Alterar senha'}</Button></div></form>
            </Card>
        </div>
    </div>;
}

export default Configuracoes;
