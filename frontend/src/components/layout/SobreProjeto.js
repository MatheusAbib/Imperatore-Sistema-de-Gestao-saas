import React, { useEffect, useRef } from 'react';
import {
    FiX,
    FiTrendingUp,
    FiPackage,
    FiClipboard,
    FiCoffee,
    FiUsers,
    FiFileText,
    FiMail,
    FiGithub,
    FiLinkedin,
    FiArrowRight,
    FiCheckCircle
} from 'react-icons/fi';
import '../../assets/css/SobreProjeto.css';

const recursos = [
    { icon: FiTrendingUp, titulo: "Custos e rentabilidade", descricao: "Monte fichas técnicas com quantidades e conversões de unidades. Compare o custo dos ingredientes com o preço de venda para avaliar margens.", cor: "terracota" },
    { icon: FiPackage, titulo: "Estoque por lotes", descricao: "Consulte ingredientes, lotes, saldos e vencimentos. Identifique produtos próximos da validade e planeje melhor suas compras.", cor: "verde" },
    { icon: FiClipboard, titulo: "Comandas e atendimento", descricao: "Abra comandas por mesa e cliente, registre produtos e observações e confirme entregas. O fechamento só é permitido após a entrega de todos os pedidos.", cor: "dourado" },
    { icon: FiCoffee, titulo: "Painel da cozinha", descricao: "Receba pedidos do atendimento, atualize as etapas de preparo e avise o atendente quando um pedido pronto estiver aguardando retirada.", cor: "azul" },
    { icon: FiUsers, titulo: "Equipes e permissões", descricao: "Cadastre funcionários e defina permissões conforme suas responsabilidades. Consulte o histórico de ações para acompanhar a operação.", cor: "roxo" },
    { icon: FiFileText, titulo: "Vendas e relatórios", descricao: "Consulte o faturamento das comandas fechadas, os produtos mais vendidos e as margens estimadas. Exporte relatórios em PDF ou Excel.", cor: "marrom" }
];

const etapas = [
    {
        titulo: 'Cadastre e planeje',
        descricao: 'Defina ingredientes, conversões, fichas técnicas, preços e equipes.'
    },
    {
        titulo: 'Atenda e prepare',
        descricao: 'O atendente registra pedidos, a cozinha prepara e sinaliza quando estão prontos. Após a entrega, a comanda pode ser fechada.'
    },
    {
        titulo: 'Analise os resultados',
        descricao: 'Acompanhe estoque, faturamento e margens para orientar compras e preços.'
    }
];

function SobreProjeto({ aberto, onClose, onCopiarEmail }) {
    const painelRef = useRef(null);
    const fecharRef = useRef(null);
    const onCloseRef = useRef(onClose);

    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        if (!aberto) return;

        const elementoAnterior = document.activeElement;
        const overflowAnterior = document.body.style.overflow;

        document.body.style.overflow = 'hidden';

        fecharRef.current?.focus();

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                onCloseRef.current();
                return;
            }

            if (e.key !== 'Tab' || !painelRef.current) return;

            const elementos = painelRef.current.querySelectorAll(
                'a[href], button:not([disabled]), input:not([disabled]), [tabindex="0"]'
            );

            if (!elementos.length) return;

            const primeiro = elementos[0];
            const ultimo = elementos[elementos.length - 1];

            if (e.shiftKey && document.activeElement === primeiro) {
                e.preventDefault();
                ultimo.focus();
            } else if (!e.shiftKey && document.activeElement === ultimo) {
                e.preventDefault();
                primeiro.focus();
            }
        };

        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = overflowAnterior;
            document.removeEventListener('keydown', handleKeyDown);
            elementoAnterior?.focus();
        };
    }, [aberto]);

    return (
        <div
            className={`isp-overlay ${aberto ? 'isp-open' : ''}`}
            onClick={onClose}
            aria-hidden={!aberto}
        >
            <section
                ref={painelRef}
                className="isp-sheet"
                role="dialog"
                aria-modal={aberto ? true : undefined}
                aria-labelledby="isp-title"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="isp-header">
                    <div className="isp-handle" />

                    <div className="isp-header-content">
                        <div className="isp-header-brand">
                            <div className="isp-brand-icon">
                                <img src="/crown.png" alt="" />
                            </div>

                            <div>
                                <span>Conheça o sistema</span>
                                <h2 id="isp-title">
                                    Sobre o Imperatore
                                </h2>
                            </div>
                        </div>

                        <button
                            ref={fecharRef}
                            type="button"
                            className="isp-close"
                            onClick={onClose}
                            aria-label="Fechar informações sobre o projeto"
                            tabIndex={aberto ? 0 : -1}
                        >
                            <FiX size={22} />
                        </button>
                    </div>
                </header>

                <div className="isp-scroll">
                    <div className="isp-content">
                        <section className="isp-intro">
                            <div className="isp-intro-text">
                                <span className="isp-eyebrow">
                                    Gestão integrada
                                </span>

                                <h3>
                                    Controle seu estabelecimento em um único sistema.
                                </h3>

                                <p>
                                    O Imperatore é um sistema de gestão
                                    desenvolvido para restaurantes, bares
                                    e cafés. Reúne estoque, cardápio, custos, atendimento, cozinha e vendas em um único ambiente.
                                </p>

                                <p>
                                    Com a gestão, o atendimento e a cozinha
                                    conectados, você acompanha a operação
                                    do estabelecimento, acompanha validades, identifica oportunidades de reduzir desperdícios e consulta os resultados das vendas.
                                </p>
                            </div>

                            <div className="isp-audience">
                                <h4>Para quem é o Imperatore?</h4>

                                {[
                                    'Proprietários — custos, equipe e resultados',
                                    'Gerentes — estoque, produtos e indicadores',
                                    'Atendentes — comandas e entregas',
                                    'Cozinheiros — preparo e alertas'
                                ].map((item) => (
                                    <div className="isp-audience-item" key={item}>
                                        <FiCheckCircle size={17} />
                                        <span>{item}</span>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section className="isp-section">
                            <div className="isp-section-heading">
                                <h3>O que você pode gerenciar</h3>
                                <p>
                                    Recursos que acompanham diferentes
                                    áreas do estabelecimento.
                                </p>
                            </div>

                            <div className="isp-resources">
                                {recursos.map(({ icon: Icon, titulo, descricao, cor }) => (
                                    <article
                                        className={`isp-resource isp-${cor}`}
                                        key={titulo}
                                    >
                                        <div className="isp-resource-icon">
                                            <Icon size={22} />
                                        </div>

                                        <h4>{titulo}</h4>
                                        <p>{descricao}</p>
                                    </article>
                                ))}
                            </div>
                        </section>

                        <section className="isp-section">
                            <div className="isp-section-heading">
                                <h3>Como funciona na prática</h3>
                                <p>
                                    Uma operação organizada em três
                                    momentos complementares.
                                </p>
                            </div>

                            <div className="isp-steps">
                                {etapas.map((etapa, index) => (
                                    <div className="isp-step" key={etapa.titulo}>
                                        <span className="isp-step-number">
                                            {String(index + 1).padStart(2, '0')}
                                        </span>

                                        <div>
                                            <h4>{etapa.titulo}</h4>
                                            <p>{etapa.descricao}</p>
                                        </div>

                                        {index < etapas.length - 1 && (
                                            <FiArrowRight className="isp-step-arrow" size={20} />
                                        )}
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section className="isp-section">
                            <div className="isp-section-heading"><h3>Exemplos de uso no dia a dia</h3></div>
                            <div className="isp-resources">
                                <article className="isp-resource isp-terracota"><h4>Conversão de unidades</h4><p>Transforme unidades de compra em unidades de uso para calcular o custo de cada porção. Por exemplo, 1 kg de carne de R$ 29 dividido em 10 porções custa R$ 2,90 por porção.</p></article>
                                <article className="isp-resource isp-verde"><h4>Histórico de vendas</h4><p>O preço registrado na venda preserva o faturamento histórico mesmo após alterações no cardápio. As margens estimadas consideram os custos cadastrados, não todas as despesas do negócio.</p></article>
                                <article className="isp-resource isp-dourado"><h4>Comunicação entre equipes</h4><p>Se um pedido pronto estiver aguardando retirada, a cozinha pode enviar um alerta. O atendente identifica a mesa e o item destacado até confirmar a entrega.</p></article>
                            </div>
                        </section>
                        <section className="isp-developer">
                            <div>
                                <span className="isp-eyebrow">
                                    Desenvolvimento
                                </span>

                                <h3>Matheus Bilítardo Abib</h3>

                                <p>
                                    Imperatore · Versão 2.0.0
                                </p>
                            </div>

                            <div className="isp-socials">
                                <button
                                    type="button"
                                    onClick={onCopiarEmail}
                                    aria-label="E-mail"
                                    tabIndex={aberto ? 0 : -1}
                                >
                                    <FiMail size={19} />
                                </button>

                                <a
                                    href="https://github.com/MatheusAbib"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="GitHub"
                                    tabIndex={aberto ? 0 : -1}
                                >
                                    <FiGithub size={19} />
                                </a>

                                <a
                                    href="https://www.linkedin.com/in/matheusabib/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="LinkedIn"
                                    tabIndex={aberto ? 0 : -1}
                                >
                                    <FiLinkedin size={19} />
                                </a>
                            </div>
                        </section>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default SobreProjeto;
