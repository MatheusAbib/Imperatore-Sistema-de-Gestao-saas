# Imperatore — Sistema de Gestão de Estabelecimentos

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-6b8c4a)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-Frontend-557b91)](https://react.dev/)
[![MySQL](https://img.shields.io/badge/MySQL-Banco%20de%20dados-b88b4a)](https://www.mysql.com/)
[![Express](https://img.shields.io/badge/Express-API%20REST-2c2c2c)](https://expressjs.com/)

O **Imperatore** é uma aplicação web de gestão voltada a restaurantes, bares e cafés. Integra administração, gestão financeira e de estoque, atendimento e cozinha em um ambiente multiestabelecimento, com permissões específicas para cada perfil de usuário.

O projeto centraliza informações operacionais e gerenciais, desde a composição e precificação dos produtos até o acompanhamento dos pedidos, fechamento de comandas e análise de vendas.

> 🔗 **Acesse o projeto online:** (https://imperatore-zeta.vercel.app/)

## Documentação do Projeto

O Imperatore possui uma documentação complementar que formaliza seus processos operacionais, requisitos funcionais, regras de negócio e diretrizes de privacidade e proteção de dados pessoais.

Esses documentos auxiliam na compreensão, manutenção e evolução do sistema, estabelecendo uma referência para desenvolvedores, gestores e demais envolvidos no projeto.

| Documento | Descrição | Acesso |
|---|---|---|
| **Documentação Geral do Projeto** | Documento de referência sobre a concepção, os objetivos e a estrutura geral do Imperatore. | [Visualizar PDF](./doc/Imperatore-documento.pdf) |
| **Modelagem de Processos (BPMN)** | Representação gráfica dos fluxos operacionais, atividades, decisões e responsabilidades dos envolvidos nos processos do sistema. | [Visualizar PDF](./doc/01-BPMN.pdf) |
| **Regras de Negócio** | Formalização das condições, restrições, validações, cálculos e relacionamentos que orientam o comportamento do sistema. | [Visualizar PDF](./doc/02-Regras-de-Negocio.pdf) |
| **Histórias de Usuário (User Stories)** | Descrição das necessidades dos diferentes perfis de usuário, acompanhadas de objetivos e critérios de aceitação das funcionalidades. | [Visualizar PDF](./doc/03-Historias-de-Usuario.pdf) |
| **LGPD e Proteção de Dados** | Diretrizes para o tratamento de dados pessoais, finalidades, bases legais, direitos dos titulares, responsabilidades, segurança da informação e plano de adequação à Lei nº 13.709/2018. | [Visualizar PDF](./doc/04-LGPD-e-Privacidade.pdf) |

### Privacidade e proteção de dados

O projeto considera os princípios da Lei Geral de Proteção de Dados Pessoais (LGPD), incluindo finalidade, adequação, necessidade, transparência, segurança, prevenção e responsabilização.

A documentação de privacidade estabelece diretrizes para o tratamento responsável das informações pessoais e apresenta medidas de proteção e recomendações para a evolução contínua do sistema.

O documento constitui uma referência para o processo de adequação à legislação, não representando, isoladamente, uma certificação de conformidade jurídica.

### Manutenção da documentação

A documentação acompanha a evolução do Imperatore e deve ser revisada sempre que houver alterações relevantes nos processos operacionais, nas regras de negócio, nas funcionalidades ou no tratamento de dados pessoais.

Todos os documentos estão disponíveis no diretório [`doc/`](./doc) deste repositório.

## Perfis de acesso

| Perfil | Responsabilidades |
| --- | --- |
| Administrador | Gerenciamento global de estabelecimentos e usuários, cadastro de administradores, indicadores administrativos, monitoramento operacional, relatórios e registros de atividades. |
| Dono | Gestão do próprio estabelecimento, produtos, fichas técnicas, ingredientes, fornecedores, lotes, estoque, vendas, relatórios, funcionários e registros. |
| Gerente | Gestão operacional, catálogo, fornecedores, lotes, estoque, indicadores de vendas, relatórios e registros do estabelecimento. |
| Atendente | Abertura de comandas, inclusão de pedidos, acompanhamento do preparo, entrega e fechamento de comandas. |
| Cozinha | Organização dos pedidos por status, início do preparo, conclusão e acompanhamento de alertas. |

Todos os perfis possuem acesso às configurações da própria conta. O cadastro de usuários é restrito aos responsáveis autorizados, sem cadastro público.

## Funcionalidades

### Administração e monitoramento

- Painel global com indicadores, gráficos e ranking de estabelecimentos.
- Filtros por estabelecimento e período, com exportação dos resultados.
- Consulta detalhada de estabelecimentos, dados cadastrais, operação e equipe.
- Cadastro, edição e exclusão de usuários conforme as permissões aplicáveis.
- Cadastro de novos administradores pelo painel administrativo, sem vínculo com estabelecimentos.
- Monitoramento de comandas abertas e pedidos com atraso operacional.
- Histórico de atividades com filtros e detalhes de cada registro.

### Gestão de produtos e fichas técnicas

- Cadastro de produtos por categoria, preço de venda e modalidade de controle de estoque: preparo, revenda ou sem controle de estoque.
- Ficha técnica exclusiva dos produtos preparados e painel de controle de estoque para produtos de revenda.
- Vinculação, alteração e desvinculação de itens de estoque da revenda, sem excluir seus cadastros.
- Adição e desvinculação de insumos da ficha técnica por modais específicos.
- Ficha técnica com quantidades de consumo, custos e indicadores de rentabilidade.
- Consulta de produtos vinculados a um ingrediente e dos ingredientes de um produto.
- Navegação direta entre fichas técnicas, ingredientes e lotes relacionados.
- Cardápio operacional com visualização em grade ou lista.
- Arquivamento, restauração e exclusão definitiva de produtos.
- Calculadora de preço de venda com indicadores de custo, lucro bruto e margem.
- Configuração dos indicadores de progresso dos produtos.
- Produtos sem controle de estoque, com possibilidade de informar o custo manualmente e configurar produtos sem ficha técnica.

### Estoque e validade

- Cadastro de ingredientes com unidade de aquisição, unidade de uso, custo médio e fator de conversão.
- Registro de lotes com quantidade, data de validade e custo de aquisição, com possibilidade de cadastro independente de um insumo.
- Vinculação e desvinculação de lotes pelo detalhe do insumo, preservando saldo e movimentações.
- Consulta do insumo associado ao lote e alteração do vínculo pela edição do lote.
- Pesquisa de lotes por nome do insumo, identificador e saldo.
- Distinção entre saldo registrado e saldo dentro da validade.
- Indicadores e filtros para lotes vencidos, próximos do vencimento e regulares.
- Consulta dos lotes e produtos relacionados a cada ingrediente.
- Arquivamento, restauração e exclusão definitiva de ingredientes.
- Reposição rápida de estoque a partir dos ingredientes, com seleção de fornecedor.
- Recebimento simultâneo de múltiplos lotes em uma única operação.
- Retirada parcial ou total de lotes, inclusive a partir dos detalhes do ingrediente.
- Registro de motivo e responsável pelas retiradas, com histórico de movimentações.
- Correção de informações de lotes cadastrados incorretamente.
- Filtros, paginação e consulta detalhada dos registros de lotes.

### Gestão de fornecedores

- Cadastro, consulta e edição de fornecedores, com validação e máscaras de CPF e CNPJ.
- Arquivamento e restauração de fornecedores.
- Associação de fornecedores aos lotes recebidos e às operações de reposição.
- Histórico de fornecimento com ingredientes, lotes, datas, quantidades recebidas, saldos e custos unitários.

### Busca global e navegação integrada

- Pesquisa de produtos, ingredientes, lotes e fornecedores em uma interface centralizada.
- Resultados agrupados por tipo de registro, com pesquisa insensível a acentos.
- Navegação direta para os detalhes dos registros encontrados.
- Acesso pelo menu lateral, pela interface móvel e pelo atalho `Ctrl + K`.
- Navegação por teclado entre resultados e confirmação com Enter.
- Disponibilidade da busca restrita aos perfis Dono e Gerente na interface.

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

### Modelagem de produtos, insumos, lotes e fornecedores

A separação entre catálogo comercial e estoque físico é fundamental para o funcionamento do Imperatore. Um produto representa aquilo que o estabelecimento comercializa; um insumo representa aquilo que mantém em estoque; um lote representa uma parcela física desse estoque, com origem, saldo, custo e validade próprios.

| Registro | Responsabilidade | Exemplo |
| --- | --- | --- |
| Produto | Item comercializado, com preço de venda e modalidade de estoque. | Bife à milanesa, Coca-Cola 350 ml |
| Insumo | Item de estoque, utilizado no preparo ou na revenda. | Arroz cru, bife bovino, Coca-Cola em lata |
| Lote | Quantidade recebida ou remanescente de um item de estoque. | 15 kg de arroz com validade em abril de 2027 |
| Fornecedor | Origem comercial dos lotes adquiridos. | Distribuidora de alimentos |
| Movimentação | Registro de entrada, saída ou ajuste de um lote. | Retirada de 2 kg por perda |

O termo **insumo** abrange tanto matérias-primas quanto mercadorias prontas para revenda. Portanto, a presença de Coca-Cola no catálogo e no estoque não representa duplicação indevida: são registros com responsabilidades distintas. O produto contém o preço de venda; o insumo concentra os dados de estoque e aquisição.

#### Relacionamentos e cardinalidades

```mermaid
erDiagram
    PRODUTO ||--o{ VINCULO_PRODUTO_INSUMO : possui
    INSUMO ||--o{ VINCULO_PRODUTO_INSUMO : integra
    INSUMO o|--o{ LOTE : agrupa
    FORNECEDOR o|--o{ LOTE : fornece
    LOTE ||--o{ MOVIMENTACAO_ESTOQUE : registra
```

O diagrama é conceitual: `VINCULO_PRODUTO_INSUMO` representa a associação intermediária entre produtos e insumos, e não necessariamente o nome físico da tabela no MySQL.

| Relacionamento | Regra |
| --- | --- |
| Produto → Insumo | Vários insumos no preparo; no máximo um item de estoque na revenda; nenhum vínculo necessário na modalidade sem controle. |
| Insumo → Produto | Pode participar de vários produtos, inclusive de diferentes fichas técnicas. |
| Insumo → Lote | Zero ou muitos lotes. |
| Lote → Insumo | Zero ou um insumo. Um lote independente não compõe o saldo de nenhum insumo. |
| Fornecedor → Lote | Zero ou muitos lotes. |
| Lote → Fornecedor | Zero ou um fornecedor. |
| Lote → Movimentação | Zero ou muitas movimentações; cada movimentação pertence a um lote. |

#### Modalidades de produtos

```mermaid
flowchart TD
    P[Produto] --> M{Modalidade}
    M --> A[Preparo]
    M --> B[Revenda]
    M --> C[Sem controle de estoque]
    A --> D[Ficha técnica: vários insumos]
    B --> E[Controle de estoque: um item vinculado]
    D --> F[Lotes dos respectivos insumos]
    E --> G[Lotes do item de revenda]
    C --> H[Custo manual, quando informado]
```

**Preparo:** um prato de frango com arroz utiliza uma ficha técnica que determina quanto de cada insumo é consumido por porção. A disponibilidade depende de todos os componentes necessários, e o custo é a soma dos custos proporcionais.

**Revenda:** uma lata de Coca-Cola é comercializada sem transformação. O produto é vinculado ao item de estoque correspondente, com a quantidade consumida por venda. Não necessita de uma receita; sua aba de controle de estoque apresenta disponibilidade, custo de aquisição, saldo e validade. O vínculo pode ser criado, substituído ou removido.

**Sem controle de estoque:** representa itens cuja comercialização não depende da baixa de lotes. O custo pode ser informado manualmente, conforme a configuração do produto.

#### Composição do estoque de um insumo

```mermaid
flowchart LR
    I[Arroz cru] --> L1[Lote 001: 10 kg]
    I --> L2[Lote 002: 15 kg]
    I --> L3[Lote 003: 20 kg]
    L1 --> T[Saldo registrado: 45 kg]
    L2 --> T
    L3 --> T
    style I fill:#b85a3a,color:#fff,stroke:#91452d
    style T fill:#e6eddf,color:#344b28,stroke:#82966f
```

Neste exemplo, o insumo possui 45 kg distribuídos em três lotes. Se o lote de 10 kg estiver vencido, o saldo registrado continua sendo 45 kg, mas o saldo válido será de 35 kg. O vencimento não apaga o registro nem representa automaticamente uma retirada física.

A coluna `ingrediente_id` de `lotes` representa um único vínculo, que pode ser nulo para lotes independentes. Um lote não pode compor simultaneamente o estoque de dois insumos.

#### Cadeia de abastecimento e consumo

```mermaid
flowchart LR
    F[Fornecedor] -->|Fornece| L[Lote]
    L -->|Compõe saldo| I[Insumo]
    I -->|Ficha técnica ou revenda| P[Produto]
    P -->|Comercialização| V[Venda]
    V -.->|Consumo previsto| I
    I -.->|Baixa FEFO| L
    L --> H[Histórico de movimentações]
```

O abastecimento ocorre do fornecedor para os lotes, que compõem o estoque dos insumos. A comercialização percorre a cadeia no sentido inverso: o produto determina os insumos necessários e a rotina de baixa identifica os lotes válidos correspondentes. A associação entre produto e lote é indireta, evitando que seja necessário reconfigurar o produto a cada reposição.

Por exemplo, um produto de revenda vinculado a Coca-Cola em lata, com consumo de uma unidade por venda, pode ter dois lotes válidos com 24 e 36 unidades. Sua disponibilidade estimada é de 60 vendas. Quando um lote se esgota, os demais continuam compondo o estoque do mesmo item.

Para um produto preparado, a disponibilidade estimada é limitada pelo insumo que permite produzir menos porções. Se houver 18 kg de frango e 15 kg de arroz, e cada porção utilizar 200 g de frango e 80 g de arroz, esses dois componentes permitem respectivamente 90 e 187 porções completas. Considerando apenas esses componentes, o limite é de 90 porções. A estimativa não desconta reservas ou pedidos pendentes.

#### Vinculação, desvinculação e integridade referencial

Vincular registros estabelece uma associação, não cria uma cópia do cadastro. Desvincular remove a associação, não equivale a excluir o registro físico.

- **Produto preparado:** desvincular um insumo remove sua participação na ficha técnica, sem apagar o insumo ou seus lotes.
- **Produto de revenda:** desvincular o item de estoque remove a referência utilizada para calcular disponibilidade e custo de aquisição. A configuração precisa ser revista antes de retomar a venda com controle de estoque.
- **Lote:** desvincular mantém o lote independente, com seu saldo, validade, fornecedor e movimentações. O saldo deixa de compor o estoque do insumo anterior.
- **Alteração de vínculo:** substitui o insumo associado ao lote. O saldo passa a compor o novo insumo; os custos médios dos insumos afetados devem refletir a alteração. A compatibilidade entre unidades de medida precisa ser respeitada para evitar transferências incoerentes.

A navegação entre registros relacionados permite consultar os insumos de um produto, os lotes e produtos de um insumo e o insumo associado a um lote. Os formulários de vínculo e as confirmações de desvínculo seguem a estrutura de modais compartilhados, preservando o contexto da consulta anterior.

**Cascata de consumo não é cascata de exclusão.** A primeira descreve a propagação operacional da venda até os lotes. A segunda é uma regra de integridade referencial do MySQL (`ON DELETE CASCADE`). Na estrutura apresentada do banco, a exclusão física de um insumo pode excluir seus lotes associados, e a exclusão física de um lote pode excluir suas movimentações. Por isso, desvincular ou arquivar é diferente de excluir definitivamente. A exclusão definitiva deve considerar os registros dependentes e as restrições existentes no banco.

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

Na revenda, o custo estimado por venda corresponde ao custo por unidade de uso do item vinculado multiplicado pela quantidade consumida por venda. A disponibilidade é calculada dividindo o saldo válido, convertido para a unidade de uso, pela quantidade por venda e arredondando para baixo. Na ausência de vínculo, esses indicadores não podem ser calculados a partir do estoque.

A calculadora de preços utiliza os custos do produto para auxiliar na definição do preço de venda e na análise da margem bruta. Produtos sem ficha técnica podem utilizar um custo informado manualmente, conforme sua configuração. A modalidade sem controle de estoque permite representar produtos cuja comercialização não depende da baixa de ingredientes.

Os indicadores de rentabilidade representam estimativas baseadas nos custos cadastrados dos ingredientes ou nos custos manuais, quando aplicáveis, não lucro líquido contábil.

### Estoque por lotes e consistência de dados

Os lotes mantêm quantidades e validades independentes, permitindo identificar quais parcelas do estoque permanecem utilizáveis.

A rotina de baixa de estoque disponível no backend prioriza lotes válidos com vencimento mais próximo (FEFO — First Expired, First Out). Utiliza transação MySQL e bloqueio de registros com `SELECT ... FOR UPDATE` para proteger a atualização concorrente dos saldos.

O recebimento simultâneo de lotes utiliza uma única transação no banco de dados, evitando a confirmação parcial do conjunto em caso de falha. Cada lote conserva sua identificação, quantidade, validade e vínculo com o fornecedor, quando informado.

As retiradas manuais permitem reduzir parcialmente o saldo ou retirar toda a quantidade disponível de um lote. O histórico de movimentações registra as entradas e saídas, incluindo o motivo e o responsável pelas retiradas, permitindo acompanhar as alterações de estoque.

### Fornecedores e ciclo de vida dos cadastros

Os fornecedores são relacionados aos lotes, permitindo consultar o histórico de abastecimento a partir dos registros de estoque. O histórico distingue a quantidade originalmente recebida do saldo atual do lote, além de apresentar informações de custo e datas.

Produtos, ingredientes e fornecedores possuem operações de arquivamento e restauração, permitindo retirar registros das listagens ativas sem recorrer imediatamente à exclusão física. Produtos e ingredientes também possuem operações de exclusão definitiva, sujeitas às regras aplicáveis aos registros relacionados.

### Pesquisa integrada

A busca global consulta os serviços dos módulos de produtos, ingredientes, lotes e fornecedores de forma concorrente. Os resultados são organizados por categoria e filtrados mediante normalização textual, permitindo localizar termos independentemente de acentos. A seleção de um resultado direciona o usuário ao registro correspondente, integrando a navegação entre módulos.

O componente de busca é disponibilizado na interface apenas para donos e gerentes. As permissões de acesso aos dados continuam sendo responsabilidade dos endpoints da API.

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

Há limitação de solicitações por IP e endereço de e-mail. Os formulários de criação e alteração de senha compartilham validação visual de comprimento mínimo e confirmação de senha. Login, logout e expiração da sessão possuem notificações próprias. O cadastro administrativo de novos administradores utiliza o mesmo padrão de confirmação de senha e comprimento mínimo de seis caracteres, com validação no servidor e verificação de e-mail duplicado.

### Componentização e experiência de uso

O frontend reutiliza componentes para botões, campos, tabelas, filtros, paginação, indicadores, estados vazios e carregamento. Os modais compartilham estrutura de cabeçalho, conteúdo, rodapé e fechamento, com gerenciamento de foco e empilhamento. A busca global também utiliza um modal separado do componente de navegação, reutilizando a estrutura compartilhada. O empilhamento permite abrir formulários a partir de detalhes de registros, preservando o contexto do modal anterior.

O contexto de autenticação centraliza o estado da sessão, enquanto os serviços HTTP encapsulam a comunicação com a API. Utilitários compartilhados concentram formatação, máscaras, paginação e geração de relatórios.

A interface utiliza CSS responsivo, estados de carregamento estruturados, notificações e padrões visuais consistentes para ações de gravação, edição e exclusão. Os vínculos de estoque e ficha técnica utilizam formulários em modais separados e confirmações de desvinculação, em vez de alertas nativos do navegador. Os nomes dos registros relacionados funcionam como pontos de navegação entre detalhes. Os filtros e contadores das listagens seguem um padrão compartilhado.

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
