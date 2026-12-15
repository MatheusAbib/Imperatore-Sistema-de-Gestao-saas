import '../../assets/css/TooltipSocial.css';
import BuscaGlobal from './BuscaGlobal';
import '../../assets/css/Operacao.css';
import { notificacoesService } from '../../services/dominios';
import ConfirmarSaidaModal from '../modals/Header/ConfirmarSaidaModal';

import '../../assets/css/Navegacao.css';
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { FiServer, FiMenu, FiX, FiChevronsLeft, FiChevronsRight } from 'react-icons/fi';

import { FiPackage, FiBox, FiClipboard, FiFileText, FiUsers, FiGrid, FiCoffee, FiBell, FiSettings, FiLogOut, FiShoppingBag, FiCheckCircle, FiTrash2, FiBellOff, FiInfo, FiBarChart2, FiClock, FiActivity } from 'react-icons/fi';

function Header({ setPagina, paginaAtual, onBuscaGlobal }) {
    const { usuario, logout } = useAuth();
    const [notificacoes, setNotificacoes] = useState([]);
    const [mostrarNotificacoes, setMostrarNotificacoes] = useState(false);
    const [modalLogout, setModalLogout] = useState(false);
    const [menuAberto, setMenuAberto] = useState(false);

    const [recolhido, setRecolhido] = useState(false);

    useEffect(() => {
        const container = document.querySelector(".container");
        container?.classList.toggle("nav-recolhida", recolhido);
        return () => container?.classList.remove("nav-recolhida");
    }, [recolhido]);

    useEffect(() => {
        const fechar = (event) => {
            if (event.key === "Escape") { setMostrarNotificacoes(false); setMenuAberto(false); }
        };
        window.addEventListener("keydown", fechar);
        return () => window.removeEventListener("keydown", fechar);
    }, []);

    const usuarioId = usuario?.id;
    const perfilUsuario = usuario?.perfil;

    useEffect(() => {
        if (!usuarioId || perfilUsuario === 'admin') return;
        let ativo = true;
        let consultando = false;
        let inicializado = false;
        const vistos = new Set();
        setNotificacoes([]);

        const carregarNotificacoes = async () => {
            if (!ativo || consultando) return;
            consultando = true;
            try {
                const response = await notificacoesService.get('/notificacoes');
                if (!ativo) return;
                const lista = response.data;
                const novas = lista.filter(n => !vistos.has(String(n.id)));
                lista.forEach(n => vistos.add(String(n.id)));
                setNotificacoes(lista);
                if (inicializado) {
                    novas.filter(n => Number(n.lida) === 0).reverse().forEach(n => {
                        const aviso = /alerta|mais de 5 minutos/i.test(n.mensagem);
                        const exibir = aviso ? toast.warning : toast.info;
                        exibir(n.mensagem, { toastId: `notificacao-${usuarioId}-${n.id}` });
                    });
                }
                inicializado = true;
            } catch (error) {
                if (ativo) console.error('Erro ao carregar notificacoes', error);
            } finally {
                consultando = false;
            }
        };

        carregarNotificacoes();
        const interval = setInterval(carregarNotificacoes, 10000);
        return () => {
            ativo = false;
            clearInterval(interval);
        };
    }, [usuarioId, perfilUsuario]);

    const marcarTodasComoLidas = async () => {
        try {
            await notificacoesService.put('/notificacoes/lidas');
            setNotificacoes(prev => prev.map(n => ({ ...n, lida: 1 })));
        } catch (error) {
            console.error('Erro ao marcar notificacoes como lidas', error);
        }
    };

    const limparTodas = async () => {
        try {
            await notificacoesService.delete('/notificacoes');
            setNotificacoes([]);
            setMostrarNotificacoes(false);
        } catch (error) {
            console.error('Erro ao limpar notificacoes', error);
        }
    };


    const confirmarLogout = () => {
        setModalLogout(false);
        logout();
    };

    const notificacoesNaoLidas = notificacoes.filter(n => Number(n.lida) === 0).length;

    const menus = {
        admin: [
            { id: 'admin', label: 'Visão geral', icon: FiGrid },
            { id: 'estabelecimentos', label: 'Estabelecimentos', icon: FiServer },
            { id: 'usuarios', label: 'Usuários', icon: FiUsers },
            { id: 'monitoramento', label: 'Monitoramento', icon: FiBarChart2 },
            { id: 'logs', label: 'Logs', icon: FiActivity },
        ],
        dono: [
            { id: 'dashboard', label: 'Painel de Controle', icon: FiGrid },
            { id: 'analise', label: 'Análise de Vendas', icon: FiBarChart2 },
            { id: 'produtos', label: 'Produtos', icon: FiPackage },
            { id: 'estoque', label: 'Estoque', icon: FiBox },
            { id: 'relatorios', label: 'Relatórios', icon: FiFileText },
            { id: 'usuarios', label: 'Usuários', icon: FiUsers },
            { id: 'logs', label: 'Logs', icon: FiActivity },
        ],
        gerente: [
            { id: 'dashboard', label: 'Painel de Controle', icon: FiGrid },
            { id: 'analise', label: 'Análise de Vendas', icon: FiBarChart2 },
            { id: 'produtos', label: 'Produtos', icon: FiPackage },
            { id: 'estoque', label: 'Estoque', icon: FiBox },
            { id: 'relatorios', label: 'Relatórios', icon: FiFileText },
            { id: 'cardapio', label: 'Cardápio', icon: FiCoffee },
            { id: 'logs', label: 'Logs', icon: FiActivity },
        ],
        atendente: [
            { id: 'comandas', label: 'Comandas', icon: FiClipboard },
            { id: 'comandas-finalizadas', label: 'Finalizadas', icon: FiClock },
            { id: 'cardapio', label: 'Cardápio', icon: FiCoffee },
        ],
        cozinha: [
            { id: 'cozinha', label: 'Cozinha', icon: FiShoppingBag },
            { id: 'cardapio', label: 'Cardápio', icon: FiCoffee },
        ]
    };

    const itensMenu = menus[usuario?.perfil] || [];

    const grupos = [
        { titulo: 'Visão geral', ids: ['admin', 'dashboard', 'analise', 'relatorios'] },
        { titulo: 'Operação', ids: ['comandas', 'comandas-finalizadas', 'cozinha', 'cardapio'] },
        { titulo: 'Estoque e produtos', ids: ['produtos', 'estoque'] },
        { titulo: 'Administração', ids: ['estabelecimentos', 'usuarios', 'monitoramento', 'logs'] }
    ];
    const navegar = (id) => {
        setPagina(id);
        setMenuAberto(false);
        setMostrarNotificacoes(false);
    };
    const iniciais = (usuario?.nome || 'U').trim().split(/\s+/).slice(0, 2).map(n => n[0]).join('').toUpperCase();
    const botao = (id, label, Icon) => (
        <button key={id} type="button" title={label} aria-label={label} aria-current={paginaAtual === id ? 'page' : undefined} className={`sidebar-btn ${paginaAtual === id ? 'active' : ''}`} onClick={() => navegar(id)}>
            <Icon size={19} /><span>{label}</span>
        </button>
    );
    const sino = () => usuario?.perfil !== 'admin' && (
        <button type="button" className="sidebar-bell" aria-label="Notificações" aria-expanded={mostrarNotificacoes} onClick={() => setMostrarNotificacoes(v => !v)}>
            <FiBell size={19} />{notificacoesNaoLidas > 0 && <span className="badge-bell">{notificacoesNaoLidas}</span>}
        </button>
    );
    return (
        <>
            <div className="mobile-header">
                <button type="button" className="hamburger-btn" aria-label="Menu" aria-expanded={menuAberto} onClick={() => { setMenuAberto(v => !v); setMostrarNotificacoes(false); }}>
                    {menuAberto ? <FiX size={24} /> : <FiMenu size={24} />}
                </button>
                <div className="mobile-header-center"><img src="/crown.png" alt="" /><span>Imperatore</span></div>
                {['dono','gerente'].includes(usuario?.perfil) && <BuscaGlobal onSelecionar={onBuscaGlobal} compacto/>}
                {sino()}
            </div>
            <div className={`mobile-overlay ${menuAberto ? 'open' : ''}`} onClick={() => { setMenuAberto(false); setMostrarNotificacoes(false); }} />
            <aside
    className={`sidebar ${menuAberto ? 'open' : ''} ${recolhido ? 'sidebar-recolhida' : ''}`}
    onClick={(event) => {
        if (window.innerWidth < 992) return;
        if (
    event.target !== event.currentTarget &&
    !event.target.matches('.sidebar-nav, .nav-group, .sidebar-footer')
) return;
        setRecolhido(v => !v);
        setMostrarNotificacoes(false);
    }}
>
                <div className="sidebar-header">
                    <div className="nav-brand"><img src="/crown.png" alt="" /><h1>Imperatore</h1></div>
                    <button type="button" className="nav-collapse" title={recolhido ? 'Expandir menu' : 'Recolher menu'} aria-label={recolhido ? 'Expandir menu' : 'Recolher menu'} onClick={() => { setRecolhido(v => !v); setMostrarNotificacoes(false); }}>{recolhido ? <FiChevronsRight size={19} /> : <FiChevronsLeft size={19} />}</button>
                    <button type="button" className="nav-mobile-close" aria-label="Fechar menu" onClick={() => setMenuAberto(false)}><FiX size={20} /></button>
                </div>
                <div className="nav-workspace"><FiServer size={19} /><div><strong className="imp-social-tooltip" data-tooltip={usuario?.estabelecimento_nome || 'Administração'}>{usuario?.estabelecimento_nome || 'Administração'}</strong><small>{usuario?.perfil}</small></div></div>
                {['dono','gerente'].includes(usuario?.perfil) && <BuscaGlobal onSelecionar={onBuscaGlobal} desktop/>}
                <nav className="sidebar-nav" aria-label="Navegação principal">
                    {grupos.map(grupo => {
                        const itens = grupo.ids.map(id => itensMenu.find(item => item.id === id)).filter(Boolean);
                        return itens.length > 0 && <div className="nav-group" key={grupo.titulo}><div className="nav-group-label">{grupo.titulo}</div>{itens.map(item => botao(item.id, item.label, item.icon))}</div>;
                    })}
                </nav>
                <div className="sidebar-footer">
                    
                    {botao('sobre', 'Sobre o Sistema', FiInfo)}
                    <div className="nav-account"><div className="nav-avatar">{iniciais}</div><div className="nav-account-name imp-social-tooltip" data-tooltip={usuario?.nome}>
    <strong>{usuario?.nome}</strong>
    <small>{usuario?.perfil}</small>
</div>
<div className="nav-account-actions">
    <button
        type="button"
        className={`sidebar-bell nav-settings ${paginaAtual === 'configuracoes' ? 'active' : ''}`}
        title="Configurações"
        aria-label="Configurações"
        aria-current={paginaAtual === 'configuracoes' ? 'page' : undefined}
        onClick={() => navegar('configuracoes')}
    >
        <FiSettings size={19} />
    </button>
    {sino()}
</div></div>
                    <button type="button" className="sidebar-btn sidebar-sair" title="Sair" aria-label="Sair" onClick={() => setModalLogout(true)}><FiLogOut size={19} /><span>Sair</span></button>
                </div>
            </aside>
            {mostrarNotificacoes && <div className="nav-notification-overlay" onClick={() => setMostrarNotificacoes(false)} />}
                {mostrarNotificacoes && (
                    <div className="notificacoes-dropdown">
                        <div className="notificacoes-header">
                            <span className="imp-notification-heading"><FiBell size={19} /> Notificações <small>{notificacoesNaoLidas}</small></span>
                            <button type="button" className="nav-notification-close" aria-label="Fechar notificações" onClick={() => setMostrarNotificacoes(false)}><FiX size={18} /></button>
                            {notificacoes.length > 0 && (
                                <div className="notificacoes-actions">
                                    <button disabled={!notificacoesNaoLidas} onClick={marcarTodasComoLidas} className="notificacoes-btn lido">
                                        <FiCheckCircle size={16} />
                                        Ler todas
                                    </button>
                                    <button onClick={limparTodas} className="notificacoes-btn limpar">
                                        <FiTrash2 size={16} />
                                        Limpar
                                    </button>
                                </div>
                            )}
                        </div>
                        <div className="notificacoes-list">
                            {notificacoes.length > 0 ? (
                                notificacoes.map(notif => (
                                    <div key={notif.id} className={`notificacao-item-dropdown ${Number(notif.lida) === 0 ? "op-nao-lida" : "op-lida"}`}>
                                        <span className="imp-notification-symbol"><FiBell size={16} /></span>
                                        <div className="imp-notification-content"><span className="notificacao-text">{notif.mensagem}</span>
                                        <span className="notificacao-tempo">
                                            {new Date(notif.created_at).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                                        </span></div>
                                    </div>
                                ))
                            ) : (
                                <div className="notificacoes-vazio">
                                    <FiBellOff size={32} />
                                    <p>Nenhuma notificação</p>
                                    <span>As notificações aparecerão aqui</span>
                                </div>
                            )}
                        </div>
                    </div>
                )}

            {modalLogout && (
                <ConfirmarSaidaModal confirmarLogout={confirmarLogout} setModalLogout={setModalLogout} />
            )}
        </>
    );
}

export default Header;
