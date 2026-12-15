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
    FiTruck,
    FiSearch,
    FiCheckCircle
} from 'react-icons/fi';
import '../../assets/css/SobreProjeto.css';
import '../../assets/css/TooltipSocial.css';

const recursos = [
    { icon: FiTrendingUp, titulo: 'Conheça a rentabilidade do seu cardápio', descricao: 'Descubra quanto custa preparar cada produto, compare custos e preços de venda e simule novas margens antes de alterar o cardápio.', cor: 'terracota' },
    { icon: FiPackage, titulo: 'Reduza perdas de estoque', descricao: 'Acompanhe quantidades disponíveis e datas de validade. Identifique mercadorias próximas do vencimento e organize suas reposições.', cor: 'verde' },
    { icon: FiCoffee, titulo: 'Organize seus produtos', descricao: 'Gerencie alimentos preparados, mercadorias para revenda e produtos que não precisam de controle de estoque em um mesmo catálogo.', cor: 'dourado' },
    { icon: FiTruck, titulo: 'Acompanhe suas compras', descricao: 'Cadastre fornecedores, registre recebimentos e consulte o histórico de abastecimento para planejar melhor suas próximas compras.', cor: 'azul' },
    { icon: FiClipboard, titulo: 'Simplifique o atendimento', descricao: 'Organize comandas por mesa, registre pedidos e observações e acompanhe os itens até a entrega ao cliente.', cor: 'marrom' },
    { icon: FiCoffee, titulo: 'Conecte atendimento e cozinha', descricao: 'Permita que a cozinha acompanhe os pedidos recebidos e informe quando estiverem prontos, reduzindo falhas de comunicação.', cor: 'terracota' },
    { icon: FiUsers, titulo: 'Distribua responsabilidades', descricao: 'Organize sua equipe com acessos adequados às funções de cada funcionário e acompanhe as atividades realizadas.', cor: 'roxo' },
    { icon: FiFileText, titulo: 'Entenda suas vendas', descricao: 'Identifique os produtos mais vendidos, acompanhe o faturamento, o ticket médio e as margens estimadas. Exporte relatórios em PDF e Excel.', cor: 'verde' },
    { icon: FiSearch, titulo: 'Encontre informações rapidamente', descricao: 'Localize produtos, insumos, lotes e fornecedores sem precisar percorrer diferentes telas para encontrar um cadastro.', cor: 'azul' }
];

const etapas = [
    {
        titulo: 'Cadastre e planeje',
        descricao: 'Organize seu cardápio, cadastre fornecedores, registre mercadorias e defina os acessos da equipe.'
    },
    {
        titulo: 'Atenda e prepare',
        descricao: 'O atendente registra pedidos, a cozinha prepara e sinaliza quando estão prontos. Após a entrega, a comanda pode ser fechada.'
    },
    {
        titulo: 'Analise os resultados',
        descricao: 'Acompanhe o estoque, identifique seus produtos mais vendidos e utilize os resultados para orientar compras e preços.'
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
                                    e cafés. Reúne compras, fornecedores, estoque, cardápio, custos, atendimento, cozinha e vendas em um único ambiente.
                                </p>

                                                                <p>
                                    Em vez de manter informações espalhadas
                                    entre planilhas, anotações e diferentes
                                    ferramentas, você pode acompanhar a
                                    operação em um único lugar, entender
                                    seus custos e identificar situações que
                                    precisam de atenção.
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
                            <div className="isp-section-heading">
                                <h3>Como o Imperatore pode ajudar seu negócio</h3>
                                <p>Situações comuns de restaurantes, bares e cafés.</p>
                            </div>
                            <div className="isp-resources">
                                <article className="isp-resource isp-terracota">
                                    <h4>Seu hambúrguer está dando retorno?</h4>
                                    <p>Se um hambúrguer custa R$ 6,25 em ingredientes e é vendido por R$ 25,00, você consegue visualizar a diferença de R$ 18,75 antes das demais despesas. Assim, pode avaliar se o preço praticado faz sentido.</p>
                                </article>
                                <article className="isp-resource isp-verde">
                                    <h4>Evite perder mercadorias</h4>
                                    <p>Ao receber diferentes lotes de um mesmo ingrediente, acompanhe separadamente suas validades e quantidades. Identifique o que precisa ser utilizado primeiro e planeje novas compras.</p>
                                </article>
                                <article className="isp-resource isp-azul">
                                    <h4>Saiba quando repor suas bebidas</h4>
                                    <p>Se você recebeu 24 latas de refrigerante e vendeu cinco, acompanhe as 19 unidades restantes no estoque vinculado. Isso facilita o planejamento das próximas reposições.</p>
                                </article>
                                <article className="isp-resource isp-dourado">
                                    <h4>Melhore a comunicação da equipe</h4>
                                    <p>O atendente registra o pedido e a cozinha acompanha o preparo. Quando estiver pronto, a equipe de atendimento recebe a atualização e pode organizar a entrega.</p>
                                </article>
                                <article className="isp-resource isp-roxo">
                                    <h4>Conheça seus produtos mais vendidos</h4>
                                    <p>Compare os resultados do cardápio em diferentes períodos. Identifique quais produtos têm maior procura e quais merecem uma revisão de preço ou disponibilidade.</p>
                                </article>
                                <article className="isp-resource isp-marrom">
                                    <h4>Mantenha suas compras organizadas</h4>
                                    <p>Consulte os fornecedores responsáveis pelas mercadorias recebidas e acompanhe custos, datas e quantidades de compras anteriores, sem depender de anotações separadas.</p>
                                </article>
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
                                    className="imp-social-tooltip"
                                    data-tooltip="matheus.abib.ma@gmail.com"
                                    tabIndex={aberto ? 0 : -1}
                                >
                                    <FiMail size={19} />
                                </button>

                                <a
                                    href="https://github.com/MatheusAbib"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="GitHub"
                                    className="imp-social-tooltip"
                                    data-tooltip="@MatheusAbib"
                                    tabIndex={aberto ? 0 : -1}
                                >
                                    <FiGithub size={19} />
                                </a>

                                <a
                                    href="https://www.linkedin.com/in/matheusabib/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="LinkedIn"
                                    className="imp-social-tooltip"
                                    data-tooltip="Matheus Bilítardo Abib"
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
