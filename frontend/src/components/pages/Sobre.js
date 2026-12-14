import { PageHeader } from '../ui';
import React from 'react';
import { FiTrendingUp, FiPackage, FiClipboard, FiCoffee, FiUsers, FiFileText, FiMail, FiGithub, FiLinkedin, FiMessageCircle, FiArrowRight } from 'react-icons/fi';
import '../../assets/css/Sobre.css';

const recursos = [
    { icon: FiTrendingUp, titulo: "Custos e rentabilidade", descricao: "Calcule o custo de cada receita pela ficha técnica e acompanhe margens, lucro e sugestões de preço.", cor: "terracota" },
    { icon: FiPackage, titulo: "Estoque por lotes", descricao: "Controle quantidades e validades, acompanhe alertas e a baixa de ingredientes pelo consumo.", cor: "verde" },
    { icon: FiClipboard, titulo: "Comandas e atendimento", descricao: "Abra comandas por mesa ou cliente, registre quantidades e observações e acompanhe os pedidos até a entrega.", cor: "dourado" },
    { icon: FiCoffee, titulo: "Painel da cozinha", descricao: "Organize pedidos pendentes, em preparo e prontos, com atualização periódica e alertas de espera.", cor: "azul" },
    { icon: FiUsers, titulo: "Equipes e permissões", descricao: "Separe responsabilidades entre administração, gestão, atendimento e cozinha, com histórico de ações.", cor: "roxo" },
    { icon: FiFileText, titulo: "Vendas e relatórios", descricao: "Compare faturamento, produtos mais vendidos e rentáveis, consulte o histórico de preços de venda e exporte PDF ou Excel.", cor: "marrom" }
];

const perfis = [
    ['Administrador', 'Gerencia estabelecimentos, usuários e registros de ações de todo o sistema.'],
    ['Dono', 'Administra seu estabelecimento, equipe, produtos, estoque e relatórios.'],
    ['Gerente', 'Acompanha a operação, cardápio, estoque, comandas e indicadores.'],
    ['Atendente', 'Abre comandas, registra pedidos e acompanha a entrega.'],
    ['Cozinha', 'Consulta pedidos e atualiza as etapas de preparo.']
];

function Sobre() {
    return (
        <div className="page-content imp-about">
            <PageHeader className="page-header"><div><h1>Sobre o sistema</h1><p>Conheça os recursos e o funcionamento do Imperatore.</p></div></PageHeader>
            <section className="imp-about-hero">
                <div><div className="imp-about-brand"><img src="/crown.png" alt="" /> Imperatore</div><h2>Gestão integrada de estabelecimentos</h2><p>Restaurantes, bares e cafés: do cadastro dos ingredientes ao atendimento, preparo e análise de vendas.</p></div>
                <div className="imp-about-meta"><span>Versão 2.0.0</span><span>Desenvolvido em 2026</span></div>
            </section>
            <section className="imp-about-section"><h2>Fluxo operacional</h2><div className="imp-about-flow">{['Ingredientes e ficha técnica', 'Comandas e pedidos', 'Preparo e entrega', 'Análise de resultados'].map((item, index) => <div key={item}><span>{String(index + 1).padStart(2, '0')}</span><strong>{item}</strong>{index < 3 && <FiArrowRight aria-hidden="true" />}</div>)}</div></section>
            <section className="imp-about-section"><h2>Recursos do sistema</h2><div className="imp-about-grid">{recursos.map(({icon: Icon, titulo, descricao, cor}) => <article className={'imp-about-card imp-about-' + cor} key={titulo}><Icon size={23} /><h3>{titulo}</h3><p>{descricao}</p></article>)}</div></section>
            <section className="imp-about-section"><h2>Como os custos são calculados</h2><div className="imp-about-grid imp-about-two"><article className="imp-about-card"><h3>Conversão de unidades</h3><p>O fator de conversão relaciona a unidade de compra à unidade utilizada na receita.</p><div className="imp-about-calc"><span>1 kg de carne · R$ 29,00</span><span>÷ 10 porções</span><strong>R$ 2,90 por porção</strong></div><p>Outro exemplo: um pacote de 12 pães por R$ 8,00 resulta em aproximadamente R$ 0,67 por unidade.</p></article><article className="imp-about-card"><h3>Ficha técnica e margem</h3><p>O custo do produto resulta da soma dos ingredientes e suas quantidades. Exemplo ilustrativo de um X-Burger:</p><div className="imp-about-calc"><span>Preço de venda · R$ 25,00</span><span>Custo dos ingredientes · R$ 6,25</span><strong>R$ 18,75 de diferença · 75% de margem</strong></div><p>A margem considera o custo cadastrado, não necessariamente todas as despesas do estabelecimento.</p></article></div></section>
            <section className="imp-about-section"><h2>Acompanhamento da operação</h2><div className="imp-about-grid imp-about-two"><article className="imp-about-card"><h3>Validade dos lotes</h3><div className="imp-about-status">{[['Vencido','red'],['Vence hoje','yellow'],['Até 7 dias','orange'],['Dentro da validade','green']].map(([t,c]) => <span key={t} style={{background: `var(--${c}-light)`, borderColor: `var(--${c})`}}>{t}</span>)}</div><p>Um ingrediente pode ter vários lotes com quantidades e datas de validade distintas.</p></article><article className="imp-about-card"><h3>Etapas dos pedidos</h3><div className="imp-about-status">{['Pendente','Em preparo','Pronto','Entregue'].map(t => <span key={t}>{t}</span>)}</div><p>O painel da cozinha é atualizado a cada 5 segundos e sinaliza pedidos prontos há mais de 5 minutos. Comandas encerradas passam pela limpeza automática após duas horas.</p></article><article className="imp-about-card"><h3>Indicadores e relatórios</h3><p>Distribuição de margens, dez produtos mais rentáveis, ranking de vendas, produtos sem venda, faturamento e sugestões de preço para margens abaixo de 50%. Exportação de produtos, ingredientes, lotes e vendas em PDF ou Excel.</p><p>O preço registrado no momento da venda preserva o histórico de faturamento.</p></article><article className="imp-about-card"><h3>Histórico de ações</h3><p>Registros de criação, edição, exclusão, mudanças de status e login permitem acompanhar as atividades. O administrador consulta registros gerais; dono e gerente consultam os do próprio estabelecimento.</p></article></div></section>
            <section className="imp-about-section"><h2>Perfis e responsabilidades</h2><div className="imp-about-roles">{perfis.map(([nome, descricao]) => <div key={nome}><FiUsers size={19}/><strong>{nome}</strong><p>{descricao}</p></div>)}</div></section>
            <section className="imp-about-section"><h2>Desenvolvimento</h2><div className="imp-about-card imp-about-author"><div><h3>Matheus Bilítardo Abib</h3><p>React, Node.js, Express, MySQL, JWT e bcrypt.</p></div><div className="imp-about-links"><a href="mailto:matheus.abib.ma@gmail.com" aria-label="E-mail"><FiMail/></a><a href="https://wa.me/5511975072008" target="_blank" rel="noreferrer" aria-label="WhatsApp"><FiMessageCircle/></a><a href="https://github.com/MatheusAbib" target="_blank" rel="noreferrer" aria-label="GitHub"><FiGithub/></a><a href="https://www.linkedin.com/in/matheusabib/" target="_blank" rel="noreferrer" aria-label="LinkedIn"><FiLinkedin/></a></div></div></section>
        </div>
    );
}

export default Sobre;
