import '../../assets/css/TooltipSocial.css';
import { toast } from 'react-toastify';
import { PageHeader } from '../ui';
import React from 'react';
import { FiTrendingUp, FiPackage, FiClipboard, FiCoffee, FiUsers, FiFileText, FiMail, FiGithub, FiLinkedin, FiMessageCircle, FiArrowRight } from 'react-icons/fi';
import '../../assets/css/Sobre.css';

const capitulos = [
    {
        id: 'inicio',
        icon: FiTrendingUp,
        titulo: 'Primeiros passos e painel de controle',
        descricao: 'Organize os cadastros do estabelecimento antes de iniciar as vendas.',
        topicos: [
            ['Por onde começar?', 'Cadastre seus fornecedores e insumos, registre os lotes recebidos e configure os produtos que serão comercializados. Depois, organize sua equipe e as permissões de acesso.'],
            ['Painel de controle', 'Utilize o painel para acompanhar os principais indicadores do estabelecimento. Consulte os resultados das vendas, a situação do estoque e os registros que precisam de atenção.'],
            ['Busca de registros', 'Utilize a busca da barra lateral ou pressione Ctrl + K para localizar produtos, insumos, lotes e fornecedores. Selecione um resultado para consultar seus detalhes.']
        ]
    },
    {
        id: 'produtos',
        icon: FiCoffee,
        titulo: 'Produtos e cardápio',
        descricao: 'Gerencie tudo aquilo que será comercializado pelo estabelecimento.',
        topicos: [
            ['Cadastro de produtos', 'Informe o nome, a categoria, o preço de venda e a modalidade de controle de estoque. A modalidade determina como o produto se relaciona com os insumos.'],
            ['Produto de preparo', 'Utilize esta modalidade para alimentos e bebidas preparados no estabelecimento. A ficha técnica informa quais insumos são utilizados e a quantidade necessária de cada um.'],
            ['Produto de revenda', 'Utilize para mercadorias vendidas diretamente, como refrigerantes em lata e garrafas de água. Vincule um insumo e informe a quantidade consumida a cada venda.'],
            ['Sem controle de estoque', 'Utilize quando a comercialização não depender do saldo de insumos. O custo pode ser informado manualmente, quando aplicável.'],
            ['Disponibilidade e arquivamento', 'Controle quais produtos podem ser comercializados. Arquive cadastros que não utiliza mais e restaure-os quando necessário. A exclusão definitiva é uma operação diferente do arquivamento.'],
            ['Indicadores e precificação', 'Consulte os custos, margens e indicadores de progresso. Utilize a calculadora de preços para simular valores de venda antes de alterar o cardápio.']
        ]
    },
    {
        id: 'insumos',
        icon: FiPackage,
        titulo: 'Insumos e controle de estoque',
        descricao: 'Controle os materiais e mercadorias utilizados na operação.',
        topicos: [
            ['O que é um insumo?', 'É um item mantido em estoque. Pode ser um ingrediente, como farinha, ou uma mercadoria pronta para revenda, como uma lata de refrigerante.'],
            ['Cadastro e unidades', 'Informe a unidade de aquisição, a unidade de uso e o fator de conversão. Essas informações permitem calcular corretamente o consumo e o custo dos produtos.'],
            ['Estoque e disponibilidade', 'O saldo de um insumo é composto pelos lotes vinculados a ele. O saldo dentro da validade considera apenas as quantidades utilizáveis.'],
            ['Reposição rápida', 'Abra os detalhes do insumo para registrar novas entradas, informando quantidade, custo, validade e fornecedor, quando disponível.'],
            ['Consulta de vínculos', 'Nos detalhes do insumo, consulte os produtos que o utilizam e os lotes que compõem seu estoque. É possível navegar diretamente entre os registros relacionados.'],
            ['Arquivamento', 'Arquive insumos que deixaram de ser utilizados. Antes de excluir definitivamente um cadastro, confira seus vínculos e movimentações.']
        ]
    },
    {
        id: 'lotes',
        icon: FiClipboard,
        titulo: 'Lotes e movimentações',
        descricao: 'Acompanhe separadamente cada entrada de mercadorias.',
        topicos: [
            ['O que é um lote?', 'É um registro de uma quantidade recebida, com identificação, custo, datas e validade próprios. Um insumo pode possuir vários lotes, mas cada lote pode estar vinculado a apenas um insumo por vez.'],
            ['Recebimento de mercadorias', 'Registre os dados de cada lote recebido. Quando uma compra possuir vários lotes, utilize o recebimento simultâneo para cadastrar todos em uma mesma operação.'],
            ['Lotes independentes', 'Um lote pode ser cadastrado sem insumo vinculado. Enquanto estiver independente, seu saldo não compõe o estoque de nenhum insumo.'],
            ['Vincular e desvincular', 'Nos detalhes do insumo ou na edição do lote, gerencie os vínculos existentes. Ao transferir um lote para outro insumo, seu saldo passa a integrar o novo cadastro. Confira se as unidades são compatíveis.'],
            ['Retiradas de estoque', 'Registre retiradas parciais ou totais em casos de perdas, descarte ou outras necessidades. Informe o motivo para manter o histórico da movimentação.'],
            ['Validade e consumo', 'Acompanhe os lotes vencidos, próximos do vencimento e dentro da validade. Na baixa de estoque por consumo, a prioridade é utilizar os lotes válidos com vencimento mais próximo.'],
            ['Correção de informações', 'Utilize a edição do lote para corrigir informações cadastradas incorretamente. Consulte o histórico para acompanhar as entradas e retiradas realizadas.']
        ]
    },
    {
        id: 'fornecedores',
        icon: FiUsers,
        titulo: 'Fornecedores e abastecimento',
        descricao: 'Organize as empresas e pessoas responsáveis pelo fornecimento de mercadorias.',
        topicos: [
            ['Cadastro de fornecedores', 'Registre os dados cadastrais e de contato dos fornecedores. Essas informações facilitam a identificação da origem das compras.'],
            ['Vínculo com lotes', 'Selecione o fornecedor durante o recebimento ou a reposição de estoque. Um fornecedor pode estar associado a diversos lotes de diferentes insumos.'],
            ['Histórico de fornecimento', 'Consulte os lotes recebidos, as datas, as quantidades originalmente adquiridas, os saldos atuais e os custos unitários. Utilize essas informações para acompanhar compras anteriores.'],
            ['Arquivamento e restauração', 'Arquive fornecedores com os quais não trabalha mais, mantendo seus registros para consultas posteriores.']
        ]
    },
    {
        id: 'atendimento',
        icon: FiClipboard,
        titulo: 'Comandas e atendimento',
        descricao: 'Acompanhe o atendimento desde a abertura da comanda até seu encerramento.',
        topicos: [
            ['Abrir uma comanda', 'Identifique a mesa e, quando necessário, o cliente. Adicione os produtos solicitados, suas quantidades e observações.'],
            ['Registrar pedidos', 'Os pedidos ficam disponíveis para acompanhamento da operação. Observe os status para identificar quais itens ainda estão aguardando preparo ou entrega.'],
            ['Confirmar entrega', 'Quando um pedido estiver pronto, registre sua entrega ao cliente para atualizar a situação da comanda.'],
            ['Fechar a comanda', 'Confira os itens, os valores e as pendências antes de finalizar o atendimento. Os pedidos devem estar entregues para concluir o fechamento.'],
            ['Consultar atendimentos anteriores', 'As comandas encerradas deixam a listagem operacional após o período de exibição, mas continuam disponíveis para consultas históricas e indicadores.']
        ]
    },
    {
        id: 'cozinha',
        icon: FiCoffee,
        titulo: 'Painel da cozinha',
        descricao: 'Organize os pedidos e mantenha o atendimento informado.',
        topicos: [
            ['Pedidos pendentes', 'Consulte os pedidos recebidos do atendimento, incluindo quantidades e observações.'],
            ['Em preparo', 'Atualize o status ao iniciar a preparação para que a equipe de atendimento acompanhe o andamento.'],
            ['Pedidos prontos', 'Finalize o preparo para sinalizar que os itens podem ser entregues ao cliente.'],
            ['Alertas de espera', 'Pedidos prontos há mais de cinco minutos recebem destaque. A cozinha pode sinalizar ao atendimento que um pedido está aguardando retirada.'],
            ['Atualização automática', 'As informações das telas operacionais são atualizadas periodicamente, facilitando a comunicação entre atendimento e cozinha.']
        ]
    },
    {
        id: 'vendas',
        icon: FiFileText,
        titulo: 'Análise de vendas e relatórios',
        descricao: 'Entenda os resultados comerciais do estabelecimento.',
        topicos: [
            ['Faturamento', 'Representa os valores das vendas consideradas no período selecionado, a partir das comandas fechadas.'],
            ['Ticket médio', 'Indica o valor médio por comanda finalizada. Divida o faturamento pela quantidade de comandas consideradas.'],
            ['Ranking de produtos', 'Identifique os produtos mais vendidos, os mais rentáveis e aqueles que não tiveram vendas no período.'],
            ['Filtros', 'Selecione períodos, categorias ou produtos para analisar conjuntos específicos de informações.'],
            ['Histórico de preços', 'O preço registrado em uma venda não é alterado quando o preço atual do produto muda. As estimativas de rentabilidade, entretanto, consideram os custos cadastrados atualmente.'],
            ['Exportação', 'Utilize os relatórios disponíveis para exportar informações de produtos, insumos, lotes e vendas em PDF ou Excel.']
        ]
    },
    {
        id: 'administracao',
        icon: FiUsers,
        titulo: 'Usuários, registros e configurações',
        descricao: 'Organize as responsabilidades e acompanhe as atividades da equipe.',
        topicos: [
            ['Usuários', 'Cadastre os funcionários e atribua os perfis adequados às suas responsabilidades. As funcionalidades disponíveis dependem das permissões de cada perfil.'],
            ['Logs', 'Consulte o histórico de atividades para identificar ações realizadas, seus responsáveis e as informações disponíveis de cada registro.'],
            ['Notificações', 'Utilize o sino da barra lateral para acompanhar os avisos disponíveis para sua conta.'],
            ['Configurações', 'Acesse o ícone de engrenagem para consultar e alterar as configurações disponíveis da sua conta.'],
            ['Recuperação de senha', 'Caso não consiga acessar sua conta, utilize a opção Esqueci minha senha na tela de login.']
        ]
    }
];

const calculos = [
    {
        titulo: 'Conversão de unidades',
        descricao: 'O fator de conversão informa quantas unidades de uso existem em uma unidade de aquisição.',
        etapas: ['1 kg de carne custa R$ 30,00', '1 kg corresponde a 1.000 gramas', 'R$ 30,00 ÷ 1.000'],
        resultado: 'R$ 0,03 por grama',
        observacao: 'Uma receita que utiliza 150 gramas dessa carne terá um custo de R$ 4,50 referente a esse insumo.'
    },
    {
        titulo: 'Custo médio de aquisição',
        descricao: 'O custo médio ponderado considera as quantidades e os respectivos custos unitários.',
        etapas: ['10 unidades a R$ 2,00 = R$ 20,00', '20 unidades a R$ 3,00 = R$ 60,00', 'R$ 80,00 ÷ 30 unidades'],
        resultado: 'R$ 2,67 por unidade',
        observacao: 'Exemplo de média ponderada. Consulte o custo médio apresentado no cadastro do insumo.'
    },
    {
        titulo: 'Custo da ficha técnica',
        descricao: 'Some o custo proporcional de todos os insumos utilizados na preparação.',
        etapas: ['Carne: R$ 4,50', 'Pão: R$ 1,00', 'Queijo: R$ 0,75'],
        resultado: 'R$ 6,25 de custo total',
        observacao: 'As quantidades utilizadas na ficha técnica determinam a participação de cada insumo no custo.'
    },
    {
        titulo: 'Lucro bruto estimado',
        descricao: 'Subtraia o custo cadastrado do preço de venda.',
        etapas: ['Preço de venda: R$ 25,00', 'Custo do produto: R$ 6,25', 'R$ 25,00 - R$ 6,25'],
        resultado: 'R$ 18,75 de lucro bruto estimado',
        observacao: 'O resultado não considera necessariamente aluguel, salários, impostos e outras despesas.'
    },
    {
        titulo: 'Margem bruta',
        descricao: 'Representa a proporção do preço de venda que permanece após descontar o custo cadastrado.',
        etapas: ['Lucro bruto: R$ 18,75', 'Preço de venda: R$ 25,00', '(18,75 ÷ 25,00) × 100'],
        resultado: '75% de margem bruta',
        observacao: 'Margem bruta não é o mesmo que lucro líquido.'
    },
    {
        titulo: 'Preço para uma margem desejada',
        descricao: 'Divida o custo do produto por um menos a margem desejada em formato decimal.',
        etapas: ['Custo: R$ 6,25', 'Margem desejada: 50%', '6,25 ÷ (1 - 0,50)'],
        resultado: 'R$ 12,50 de preço de venda',
        observacao: 'Considere também as demais despesas e as condições comerciais do estabelecimento.'
    },
    {
        titulo: 'Saldo registrado e saldo válido',
        descricao: 'O saldo registrado soma as quantidades restantes dos lotes vinculados. O saldo válido desconsidera lotes vencidos.',
        etapas: ['Lote 01: 10 kg válidos', 'Lote 02: 15 kg válidos', 'Lote 03: 5 kg vencidos'],
        resultado: '30 kg registrados · 25 kg válidos',
        observacao: 'O saldo vencido deve ser acompanhado e retirado adequadamente.'
    },
    {
        titulo: 'Disponibilidade de preparo',
        descricao: 'A quantidade possível de produtos depende do insumo que primeiro se esgota.',
        etapas: ['Carne disponível para 20 porções', 'Pães disponíveis para 30 porções', 'Queijo disponível para 15 porções'],
        resultado: 'Até 15 produtos completos',
        observacao: 'Considere o saldo válido e as quantidades necessárias de todos os insumos da receita.'
    },
    {
        titulo: 'Ticket médio',
        descricao: 'Divida o faturamento pela quantidade de comandas finalizadas consideradas no período.',
        etapas: ['Faturamento: R$ 2.500,00', '50 comandas finalizadas', 'R$ 2.500,00 ÷ 50'],
        resultado: 'R$ 50,00 por comanda',
        observacao: 'Compare períodos equivalentes para acompanhar mudanças no consumo dos clientes.'
    }
];


const perfis = [
    ['Administrador', 'Gerencia estabelecimentos, usuários e registros de ações de todo o sistema.'],
    ['Dono', 'Administra seu estabelecimento, equipe, produtos, estoque e relatórios.'],
    ['Gerente', 'Acompanha a operação, cardápio, estoque, comandas e indicadores.'],
    ['Atendente', 'Abre comandas, registra pedidos e acompanha a entrega.'],
    ['Cozinha', 'Consulta pedidos e atualiza as etapas de preparo.']
];

function Sobre() {
    const copiarEmail = async () => {
        try {
            await navigator.clipboard.writeText('matheus.abib.ma@gmail.com');
            toast.success('E-mail copiado para a área de transferência.');
        } catch {
            toast.error('Não foi possível copiar o e-mail.');
        }
    };
    return (
        <div className="page-content imp-about">
            <PageHeader className="page-header"><div><h1>Sobre o sistema</h1><p>Consulte o guia de utilização, os fluxos e os cálculos do Imperatore.</p></div></PageHeader>
            <section className="imp-about-hero">
                <div><div className="imp-about-brand"><img src="/crown.png" alt="" /> Imperatore</div><h2>Manual de utilização</h2><p>Aprenda a utilizar os recursos disponíveis, organizar seus cadastros e interpretar as informações do estabelecimento.</p></div>
                <div className="imp-about-meta"><span>Versão 2.0.0</span><span>Desenvolvido em 2026</span></div>
            </section>
                        <section className="imp-about-section">
                <h2>Como começar</h2>
                <div className="imp-about-flow">
                    {['Cadastrar insumos e fornecedores', 'Receber mercadorias', 'Configurar produtos', 'Atender e acompanhar vendas'].map((item, index) => (
                        <div key={item}>
                            <span>{String(index + 1).padStart(2, '0')}</span>
                            <strong>{item}</strong>
                            {index < 3 && <FiArrowRight aria-hidden="true" />}
                        </div>
                    ))}
                </div>
            </section>

            <section className="imp-about-section">
                <h2>Guia de utilização</h2>
                <p className="imp-manual-description">Selecione um assunto para consultar as orientações de uso. Alguns recursos estão disponíveis apenas para determinados perfis.</p>
                <nav className="imp-manual-index" aria-label="Índice do manual">
                    {capitulos.map(({ id, titulo, icon: Icon }) => (
                        <button key={id} type="button" onClick={() => document.getElementById('manual-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                            <Icon size={17} />
                            <span>{titulo}</span>
                            <FiArrowRight size={15} />
                        </button>
                    ))}
                    <button type="button" onClick={() => document.getElementById('manual-relacoes')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                        <FiPackage size={17} />
                        <span>Relação entre os cadastros</span>
                        <FiArrowRight size={15} />
                    </button>
                    <button type="button" onClick={() => document.getElementById('manual-calculos')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                        <FiTrendingUp size={17} />
                        <span>Entenda os cálculos</span>
                        <FiArrowRight size={15} />
                    </button>
                </nav>
            </section>

            {capitulos.map(({ id, icon: Icon, titulo, descricao, topicos }) => (
                <section className="imp-about-section imp-manual-chapter" id={'manual-' + id} key={id}>
                    <div className="imp-manual-heading">
                        <span className="imp-manual-icon"><Icon size={22} /></span>
                        <div>
                            <h2>{titulo}</h2>
                            <p>{descricao}</p>
                        </div>
                    </div>
                    <div className="imp-about-grid imp-about-two">
                        {topicos.map(([nome, texto]) => (
                            <article className="imp-about-card" key={nome}>
                                <h3>{nome}</h3>
                                <p>{texto}</p>
                            </article>
                        ))}
                    </div>
                </section>
            ))}

            <section className="imp-about-section imp-manual-chapter" id="manual-relacoes">
                <h2>Como os cadastros se relacionam</h2>
                <p className="imp-manual-description">Produtos, insumos, lotes e fornecedores possuem funções diferentes, mas trabalham em conjunto para manter o controle da operação.</p>

                <div className="imp-manual-chain">
                    {[
                        ['Fornecedor', 'De quem você compra'],
                        ['Lote', 'O que foi recebido'],
                        ['Insumo', 'O que existe em estoque'],
                        ['Produto', 'O que você comercializa']
                    ].map(([nome, descricao], index) => (
                        <React.Fragment key={nome}>
                            <div className="imp-manual-chain-item">
                                <strong>{nome}</strong>
                                <span>{descricao}</span>
                            </div>
                            {index < 3 && <FiArrowRight className="imp-manual-chain-arrow" size={20} />}
                        </React.Fragment>
                    ))}
                </div>

                <div className="imp-about-grid imp-about-two">
                    <article className="imp-about-card">
                        <h3>Um insumo, vários lotes</h3>
                        <p>Imagine que você comprou arroz em três momentos diferentes. Cada compra possui sua própria quantidade, custo e validade.</p>
                        <div className="imp-manual-lot-diagram">
                            <div className="imp-manual-lot-root">
                                <FiPackage size={20} />
                                <strong>Arroz cru</strong>
                                <span>Insumo</span>
                            </div>
                            <div className="imp-manual-lot-branches">
                                {[10, 15, 20].map((quantidade, index) => (
                                    <div key={index}>
                                        <strong>Lote 00{index + 1}</strong>
                                        <span>{quantidade} kg</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="imp-about-calc">
                            <span>10 kg + 15 kg + 20 kg</span>
                            <strong>45 kg de estoque registrado</strong>
                        </div>
                        <p>Um lote nunca pertence a dois insumos ao mesmo tempo. Se estiver desvinculado, não compõe o saldo de nenhum insumo.</p>
                    </article>

                    <article className="imp-about-card">
                        <h3>Um produto, vários insumos</h3>
                        <p>Um hambúrguer preparado no estabelecimento pode utilizar carne, pão e queijo. Cada um desses insumos possui seu próprio estoque.</p>
                        <div className="imp-manual-lot-diagram">
                            <div className="imp-manual-lot-root">
                                <FiCoffee size={20} />
                                <strong>X-Burger</strong>
                                <span>Produto</span>
                            </div>
                            <div className="imp-manual-lot-branches">
                                {['Carne', 'Pão', 'Queijo'].map(nome => (
                                    <div key={nome}>
                                        <strong>{nome}</strong>
                                        <span>Insumo</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <p>O mesmo insumo pode participar de diferentes fichas técnicas. O consumo de cada produto é definido pelas quantidades cadastradas.</p>
                        <p>Na revenda, o produto utiliza um único insumo vinculado. Produtos sem controle de estoque não dependem desses vínculos para comercialização.</p>
                    </article>

                    <article className="imp-about-card">
                        <h3>Exemplo de revenda</h3>
                        <p>Você recebe 24 latas de refrigerante de um fornecedor e registra um lote vinculado ao insumo Coca-Cola 350 ml.</p>
                        <div className="imp-about-calc">
                            <span>Saldo inicial: 24 latas</span>
                            <span>Consumo por venda: 1 lata</span>
                            <span>Quantidade vendida: 5 latas</span>
                            <strong>Saldo restante: 19 latas</strong>
                        </div>
                        <p>O produto representa o item vendido ao cliente. O insumo representa a mercadoria mantida em estoque.</p>
                    </article>

                    <article className="imp-about-card">
                        <h3>Vincular não é excluir</h3>
                        <p>Desvincular um lote de um insumo remove a associação entre eles, sem significar que a mercadoria foi descartada.</p>
                        <p>Da mesma forma, remover um insumo de uma ficha técnica não significa excluir seu cadastro do estoque.</p>
                        <p>Arquivar retira um cadastro das operações ativas. Excluir definitivamente é uma ação diferente e deve ser realizada com atenção aos registros relacionados.</p>
                    </article>
                </div>
            </section>

            <section className="imp-about-section imp-manual-chapter" id="manual-calculos">
                <h2>Entenda os cálculos do sistema</h2>
                <p className="imp-manual-description">Os exemplos abaixo utilizam valores fictícios para facilitar a interpretação dos indicadores.</p>
                <div className="imp-about-grid imp-about-two">
                    {calculos.map(({ titulo, descricao, etapas, resultado, observacao }) => (
                        <article className="imp-about-card" key={titulo}>
                            <h3>{titulo}</h3>
                            <p>{descricao}</p>
                            <div className="imp-about-calc">
                                {etapas.map(etapa => <span key={etapa}>{etapa}</span>)}
                                <strong>{resultado}</strong>
                            </div>
                            <p>{observacao}</p>
                        </article>
                    ))}
                </div>
            </section>

            <section className="imp-about-section">
                <h2>Perfis e responsabilidades</h2>
                <div className="imp-about-roles">
                    {perfis.map(([nome, descricao]) => (
                        <div key={nome}>
                            <FiUsers size={19} />
                            <strong>{nome}</strong>
                            <p>{descricao}</p>
                        </div>
                    ))}
                </div>
            </section>
            <section className="imp-about-section"><h2>Desenvolvimento</h2><div className="imp-about-card imp-about-author"><div><h3>Matheus Bilítardo Abib</h3><p>React, Node.js, Express, MySQL, JWT e bcrypt.</p></div><div className="imp-about-links">
    <button
        type="button"
        onClick={copiarEmail}
        aria-label="Copiar e-mail"
        className="imp-social-tooltip"
        data-tooltip="matheus.abib.ma@gmail.com"
    >
        <FiMail/>
    </button>
    <a
        href="https://wa.me/5511975072008"
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp"
        className="imp-social-tooltip"
        data-tooltip="(11) 97507-2008"
    >
        <FiMessageCircle/>
    </a>
    <a
        href="https://github.com/MatheusAbib"
        target="_blank"
        rel="noreferrer"
        aria-label="GitHub"
        className="imp-social-tooltip"
        data-tooltip="@MatheusAbib"
    >
        <FiGithub/>
    </a>
    <a
        href="https://www.linkedin.com/in/matheusabib/"
        target="_blank"
        rel="noreferrer"
        aria-label="LinkedIn"
        className="imp-social-tooltip"
        data-tooltip="Matheus Bilítardo Abib"
    >
        <FiLinkedin/>
    </a>
</div></div></section>
        </div>
    );
}

export default Sobre;
