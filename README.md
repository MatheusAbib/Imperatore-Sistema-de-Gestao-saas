# Imperatore — Sistema de Gestão de Estabelecimentos

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-6b8c4a)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-Frontend-557b91)](https://react.dev/)
[![MySQL](https://img.shields.io/badge/MySQL-Banco%20de%20dados-b88b4a)](https://www.mysql.com/)
[![Express](https://img.shields.io/badge/Express-API%20REST-2c2c2c)](https://expressjs.com/)

O **Imperatore** é uma aplicação web de gestão voltada a restaurantes, bares e cafés. Integra administração, gestão financeira e de estoque, atendimento e cozinha em um ambiente multiestabelecimento, com permissões específicas para cada perfil de usuário.

O projeto centraliza informações operacionais e gerenciais, desde a composição e precificação dos produtos até o acompanhamento dos pedidos, fechamento de comandas e análise de vendas.

> 🔗 **Acesse o projeto online:** (https://imperatore-zeta.vercel.app/)
> **Documentação:** [Documento do projeto (PDF)](./doc/Imperatore-documento.pdf)

## Perfis de acesso

| Perfil | Responsabilidades |
| --- | --- |
| Administrador | Gerenciamento global de estabelecimentos e usuários, indicadores administrativos, monitoramento operacional, relatórios e registros de atividades. |
| Dono | Gestão do próprio estabelecimento, produtos, fichas técnicas, ingredientes, estoque, vendas, relatórios, funcionários e registros. |
| Gerente | Gestão operacional, catálogo, estoque, indicadores de vendas, relatórios e registros do estabelecimento. |
| Atendente | Abertura de comandas, inclusão de pedidos, acompanhamento do preparo, entrega e fechamento de comandas. |
| Cozinha | Organização dos pedidos por status, início do preparo, conclusão e acompanhamento de alertas. |

Todos os perfis possuem acesso às configurações da própria conta. O cadastro de usuários é restrito aos responsáveis autorizados, sem cadastro público.

## Funcionalidades

### Administração e monitoramento

- Painel global com indicadores, gráficos e ranking de estabelecimentos.
- Filtros por estabelecimento e período, com exportação dos resultados.
- Consulta detalhada de estabelecimentos, dados cadastrais, operação e equipe.
- Cadastro, edição e exclusão de usuários conforme as permissões aplicáveis.
- Monitoramento de comandas abertas e pedidos com atraso operacional.
- Histórico de atividades com filtros e detalhes de cada registro.

### Gestão de produtos e fichas técnicas

- Cadastro de produtos por categoria, preço de venda e ingredientes associados.
- Ficha técnica com quantidades de consumo, custos e indicadores de rentabilidade.
- Consulta de produtos vinculados a um ingrediente e dos ingredientes de um produto.
- Navegação direta entre fichas técnicas, ingredientes e lotes relacionados.
- Cardápio operacional com visualização em grade ou lista.

### Estoque e validade

- Cadastro de ingredientes com unidade de aquisição, unidade de uso, custo médio e fator de conversão.
- Registro de lotes com quantidade e data de validade.
- Distinção entre saldo registrado e saldo dentro da validade.
- Indicadores e filtros para lotes vencidos, próximos do vencimento e regulares.
- Consulta dos lotes e produtos relacionados a cada ingrediente.

### Atendimento e cozinha

- Abertura de comandas por mesa e identificação opcional do cliente.
- Inclusão de produtos com quantidade e observações.
- Acompanhamento do estado dos pedidos e dos responsáveis pelas operações.
- Organização dos pedidos da cozinha por etapa de preparo.
- Alertas para pedidos prontos há mais de cinco minutos.
- Fechamento de comandas com validação de pedidos em preparo.
- Consulta de comandas finalizadas com itens, valores e histórico operacional.

### Indicadores e relatórios

- Faturamento, ticket médio, volume de vendas e estimativas de rentabilidade.
- Evolução das vendas e distribuição por categoria.
- Ranking de produtos e filtros por período, categoria e produto.
- Exportação em Excel e PDF, incluindo produtos, ingredientes, lotes e vendas.
- Relatórios administrativos e relatório consolidado do estabelecimento.

## Arquitetura e implementação

A aplicação utiliza uma arquitetura cliente-servidor, com frontend React, API REST em Express e persistência relacional em MySQL.

```mermaid
flowchart LR
    A[Frontend React] -->|HTTP / JSON| B[API Express]
    B --> C[Rotas e middlewares]
    C --> D[Controladores]
    D --> E[Modelos e consultas SQL]
    E --> F[(MySQL)]
    D --> G[API Brevo]
```

O backend separa rotas, controladores, modelos, configurações e middlewares. O frontend organiza páginas, componentes compartilhados, modais, serviços HTTP, contexto de autenticação e utilitários.

### Isolamento multiestabelecimento e autorização

O identificador `estabelecimento_id` relaciona os registros ao estabelecimento responsável. Nas operações restritas a um estabelecimento, as consultas utilizam esse identificador em conjunto com o identificador do recurso, evitando depender exclusivamente dos filtros da interface.

A autenticação utiliza JWT, enquanto os middlewares verificam a identidade e as permissões necessárias para acessar os recursos. O administrador possui operações globais específicas; os demais perfis operam dentro de seu escopo autorizado.

As consultas SQL utilizam parâmetros vinculados por meio do `mysql2`, evitando a concatenação direta de valores fornecidos pelos usuários.

### Cálculo de custos por ficha técnica

O sistema distingue a unidade de aquisição da unidade utilizada na preparação. O fator de conversão permite calcular o custo proporcional de cada ingrediente.

```text
Custo por unidade de uso = custo médio / fator de conversão
Custo do ingrediente na receita = custo por unidade de uso × quantidade utilizada
Custo do produto = soma dos custos dos ingredientes da ficha técnica
Lucro bruto estimado = preço de venda - custo do produto
Margem bruta estimada (%) = lucro bruto estimado / preço de venda × 100
```

Exemplo: um ingrediente adquirido por R$ 20,00 por quilograma, com fator de conversão 1.000 para gramas, possui custo de R$ 0,02 por grama. Uma receita que utiliza 150 gramas incorpora R$ 3,00 desse ingrediente ao custo do produto.

A associação entre produtos e ingredientes é representada por uma tabela relacional intermediária, permitindo reutilizar ingredientes em diferentes fichas técnicas e consultar seus vínculos nos dois sentidos.

Os indicadores de rentabilidade representam estimativas baseadas nos custos cadastrados dos ingredientes, não lucro líquido contábil.

### Estoque por lotes e consistência de dados

Os lotes mantêm quantidades e validades independentes, permitindo identificar quais parcelas do estoque permanecem utilizáveis.

A rotina de baixa de estoque disponível no backend prioriza lotes válidos com vencimento mais próximo (FEFO — First Expired, First Out). Utiliza transação MySQL e bloqueio de registros com `SELECT ... FOR UPDATE` para proteger a atualização concorrente dos saldos.

### Ciclo de vida dos pedidos

```mermaid
stateDiagram-v2
    [*] --> Pendente
    Pendente --> EmPreparo: Iniciar preparo
    EmPreparo --> Pronto: Concluir preparo
    Pronto --> Entregue: Registrar entrega
    Entregue --> [*]
```

O atendimento registra os itens da comanda e a cozinha acompanha os pedidos conforme o status. A atualização periódica das informações é realizada por consultas à API (polling), com intervalo de cinco segundos nas telas operacionais de atendimento e cozinha.

Pedidos equivalentes podem ser agrupados visualmente na cozinha sem perder seus registros individuais no banco. As operações coletivas de atualização de status utilizam transações para preservar a consistência do conjunto.

A rastreabilidade identifica os responsáveis pela abertura e fechamento de comandas, criação de pedidos e mudanças de status. O histórico permite acompanhar a participação de diferentes funcionários em uma mesma operação.

As comandas finalizadas deixam de aparecer na listagem operacional após o período de exibição, mas seus registros permanecem no banco para consultas e indicadores históricos.

### Histórico de vendas

O preço unitário é registrado no pedido no momento da inclusão do produto. Assim, alterações posteriores no preço do catálogo não modificam o valor registrado em vendas anteriores.

A análise considera comandas fechadas para os indicadores de faturamento. Os filtros permitem restringir o conjunto analisado por período, categoria e produto. A rentabilidade histórica utiliza os custos atualmente cadastrados, portanto não constitui um histórico imutável de custos de produção.

### Autenticação e recuperação de senha

As senhas são armazenadas como hashes bcrypt. A autenticação utiliza JWT, com controle de sessão no frontend e verificação no backend.

A recuperação de senha integra a API de e-mails transacionais do Brevo e segue as seguintes etapas:

1. O usuário informa seu e-mail e recebe uma resposta genérica, evitando revelar diretamente se a conta existe.
2. O backend gera um token aleatório de 32 bytes com o módulo `crypto` do Node.js.
3. Apenas o hash SHA-256 do token é armazenado para consulta, com validade de 15 minutos.
4. O link de recuperação é enviado por e-mail pela API REST do Brevo.
5. A redefinição valida o token e a senha, bloqueia os registros envolvidos e atualiza o hash bcrypt dentro de uma transação.
6. Os tokens de recuperação da conta são invalidados e a versão da sessão é incrementada, invalidando os JWT anteriores.

Há limitação de solicitações por IP e endereço de e-mail. Os formulários de criação e alteração de senha compartilham validação visual de comprimento mínimo e confirmação de senha. Login, logout e expiração da sessão possuem notificações próprias.

### Componentização e experiência de uso

O frontend reutiliza componentes para botões, campos, tabelas, filtros, paginação, indicadores, estados vazios e carregamento. Os modais compartilham estrutura de cabeçalho, conteúdo, rodapé e fechamento, com gerenciamento de foco e empilhamento.

O contexto de autenticação centraliza o estado da sessão, enquanto os serviços HTTP encapsulam a comunicação com a API. Utilitários compartilhados concentram formatação, máscaras, paginação e geração de relatórios.

A interface utiliza CSS responsivo, estados de carregamento estruturados, notificações e padrões visuais consistentes para ações de gravação, edição e exclusão.

### Exportação de documentos

A geração de PDFs utiliza jsPDF e AutoTable, com estrutura compartilhada de cabeçalho, rodapé, identificação do relatório, tabelas e paginação. A exportação de planilhas utiliza XLSX, permitindo trabalhar com os dados fora da aplicação.

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Frontend | ![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black) ![CSS](https://img.shields.io/badge/CSS-1572B6?style=flat&logo=css&logoColor=white) ![Axios](https://img.shields.io/badge/Axios-5A29E4?style=flat&logo=axios&logoColor=white) |
| Interface e visualização | ![React Icons](https://img.shields.io/badge/React_Icons-E91E63?style=flat&logo=react&logoColor=white) ![Recharts](https://img.shields.io/badge/Recharts-22B5BF?style=flat) ![React Toastify](https://img.shields.io/badge/React_Toastify-555555?style=flat&logo=react&logoColor=white) |
| Backend | ![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white) ![Express](https://img.shields.io/badge/Express-000000?style=flat&logo=express&logoColor=white) |
| Persistência | ![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat&logo=mysql&logoColor=white) ![mysql2](https://img.shields.io/badge/mysql2-4479A1?style=flat&logo=mysql&logoColor=white) |
| Autenticação e segurança | ![JWT](https://img.shields.io/badge/JWT-000000?style=flat&logo=jsonwebtokens&logoColor=white) ![bcryptjs](https://img.shields.io/badge/bcryptjs-555555?style=flat) ![Crypto](https://img.shields.io/badge/Node.js_Crypto-339933?style=flat&logo=nodedotjs&logoColor=white) |
| E-mails transacionais | ![Brevo](https://img.shields.io/badge/Brevo_REST_API-0B996E?style=flat&logo=brevo&logoColor=white) |
| Relatórios | ![XLSX](https://img.shields.io/badge/XLSX-217346?style=flat) ![jsPDF](https://img.shields.io/badge/jsPDF-BF3030?style=flat) ![jsPDF AutoTable](https://img.shields.io/badge/jsPDF_AutoTable-BF3030?style=flat) |
| Publicação | ![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat&logo=vercel&logoColor=white) |
