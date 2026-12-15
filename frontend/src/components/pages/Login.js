import React, { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
    FiTrendingUp,
    FiPackage,
    FiUsers,
    FiMail,
    FiLock,
    FiEye,
    FiEyeOff,
    FiArrowRight,
    FiAlertCircle,
    FiLoader
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import LoginFooter from '../layout/LoginFooter';
import SobreProjeto from '../layout/SobreProjeto';
import '../../assets/css/Login.css';
import RecuperarSenha from './RecuperarSenha';

function Login({ resetToken, onResetClose }) {
    const [recuperar, setRecuperar] = useState(false);
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [erro, setErro] = useState('');
    const [sobreAberto, setSobreAberto] = useState(false);
    const { login, loading } = useAuth();
    const enviandoRef = useRef(false);

    const copiarEmail = async () => {
        try {
            await navigator.clipboard.writeText('matheus.abib.ma@gmail.com');
            toast.success('E-mail copiado para a área de transferência.');
        } catch {
            toast.error('Não foi possível copiar o e-mail.');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading || enviandoRef.current || !email.trim() || !senha || sobreAberto) return;

        enviandoRef.current = true;

        setErro('');

        try {
            const result = await login(email.trim(), senha);

            if (!result.success) {
                setErro(result.error || 'Não foi possível acessar sua conta.');
            }
        } catch {
            setErro('Não foi possível acessar o sistema. Tente novamente.');
        } finally {
            enviandoRef.current = false;
        }
    };

    return (
        <div className="imperatore-login">
            <main className="il-main">
                <div className="il-graphics" aria-hidden="true">
                    <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice">
                        {Array.from({ length: 8 }, (_, i) => (
                            <path key={i} d={`M ${-180 + i * 48} 760 C ${420 + i * 36} 650 ${250 + i * 42} 120 ${740 + i * 48} -100`} />
                        ))}
                    </svg>
                </div>
                <header className="il-brand">
                    <img src="/crown.png" alt="" />
                    <span>Imperatore</span>
                </header>
                <section className="il-presentation">
                    <span className="il-eyebrow">Sistema de Gestão de Estabelecimentos</span>
                    <h1>Mais controle sobre <em>o seu negócio.</em></h1>
                    <div className="il-benefits">
                        {[
                            [FiTrendingUp, 'Entenda seus resultados', 'Acompanhe vendas, custos e rentabilidade.'],
                            [FiPackage, 'Reduza desperdícios', 'Controle ingredientes, estoque e validades.'],
                            [FiUsers, 'Integre sua operação', 'Conecte atendimento, cozinha e gestão.']
                        ].map(([Icon, titulo, descricao]) => (
                            <div className="il-benefit" key={titulo}>
                                <span className="il-benefit-icon"><Icon size={22} /></span>
                                <div><h3>{titulo}</h3><p>{descricao}</p></div>
                            </div>
                        ))}
                    </div>
                </section>
                <section className="il-access">
                    <div className="il-form-container">
                        <div className="il-form-heading">
                            <h2>Acesse sua conta</h2>
                            <p>Informe suas credenciais para entrar.</p>
                        </div>

                        {erro && (
                            <div className="il-error" role="alert">
                                <FiAlertCircle size={19} />
                                <span>{erro}</span>
                            </div>
                        )}

                        <form
                            className="il-form"
                            onSubmit={handleSubmit}
                            onKeyDown={(e) => {
                                if (e.key !== 'Enter' || e.nativeEvent.isComposing || e.target.tagName !== 'INPUT') return;
                                e.preventDefault();
                                if (!loading && email.trim() && senha && !sobreAberto) {
                                    e.currentTarget.requestSubmit();
                                }
                            }}
                            aria-busy={loading}
                        >
                            <div className="il-field">
                                <label htmlFor="imperatore-email">
                                    E-mail
                                </label>

                                <div className="il-input">
                                    <FiMail size={19} />

                                    <input
                                        id="imperatore-email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => {
                                            setEmail(e.target.value);
                                            setErro('');
                                        }}
                                        placeholder="Seu endereço de e-mail"
                                        autoComplete="username"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="il-field">
                                <div className="il-field-heading"><label htmlFor="imperatore-senha">Senha</label></div>

                                <div className="il-input">
                                    <FiLock size={19} />

                                    <input
                                        id="imperatore-senha"
                                        type={mostrarSenha ? 'text' : 'password'}
                                        value={senha}
                                        onChange={(e) => {
                                            setSenha(e.target.value);
                                            setErro('');
                                        }}
                                        placeholder="Digite sua senha"
                                        autoComplete="current-password"
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="il-password-toggle"
                                        onClick={() => setMostrarSenha(!mostrarSenha)}
                                        aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                                        aria-pressed={mostrarSenha}
                                    >
                                        {mostrarSenha
                                            ? <FiEyeOff size={19} />
                                            : <FiEye size={19} />}
                                    </button>
                                </div>
                                <div className="il-recover-bottom"><button type="button" className="il-recover-link" onClick={() => setRecuperar(true)}>Esqueci minha senha</button></div>
                            </div>

                            <button
                                type="submit"
                                className="il-submit"
                                disabled={loading || !email.trim() || !senha}
                            >
                                <span>
                                    {loading ? 'Acessando...' : 'Entrar no sistema'}
                                </span>

                                {loading
                                    ? <FiLoader className="il-spinner" size={20} />
                                    : <FiArrowRight size={20} />}
                            </button>
                        </form>

                    </div>

                </section>
            </main>

            {resetToken ? <RecuperarSenha token={resetToken} onClose={onResetClose} /> : recuperar && <RecuperarSenha emailInicial={email} onClose={() => setRecuperar(false)} />}
            <LoginFooter onSobre={() => setSobreAberto(true)} onCopiarEmail={copiarEmail} />

            <SobreProjeto
                aberto={sobreAberto}
                onCopiarEmail={copiarEmail}
                onClose={() => setSobreAberto(false)}
            />
        </div>
    );
}

export default Login;
