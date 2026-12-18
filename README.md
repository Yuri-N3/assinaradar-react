# AssinaRadar — Front-end em React

Painel para organizar assinaturas digitais, comparar valores em reais e simular economia. Esta versão é independente do projeto anterior: os dados são lidos de JSON local e nenhuma API de negócio ou cotação externa é consultada.

## Executar

Requer Node.js 24 LTS (24.15 ou superior) e pnpm 11.

```sh
npm install -g pnpm@11
pnpm install --frozen-lockfile
pnpm dev
```

Abra o endereço mostrado pelo Vite (normalmente http://localhost:5173). Não é necessário iniciar as APIs do projeto anterior nem o Docker.

```sh
pnpm test
pnpm build
pnpm preview
```

O build é gerado em `dist/`. Ao hospedar, configure o servidor para servir `index.html` em URLs de navegação, permitindo acesso direto às rotas. A aplicação exibe sua própria página 404.

## Páginas

| Endereço                | Função                                           |
| ----------------------- | ------------------------------------------------ |
| `/`                     | Visão geral, custos e categorias                 |
| `/assinaturas`          | Busca, filtros, ordenação e lista de serviços    |
| `/assinaturas/nova`     | Cadastro com validação e prévia de conversão     |
| `/assinaturas/:id`      | Detalhes, edição, exclusão e acesso ao simulador |
| `/simulador`            | Seleção de planos e projeção da economia         |
| Qualquer outro endereço | Página 404                                       |

## Componentização e navegação

React utiliza estado, propriedades, contexto e efeitos para manter a carteira consistente entre páginas. React Router implementa a navegação:

- `useNavigate`: retorno à lista após salvar e abertura do simulador com um plano selecionado (`Details.jsx`).
- `useParams`: identifica a assinatura na rota de detalhes (`Details.jsx`).
- `useLocation`: atualiza título e foco na mudança de rota (`Layout.jsx`) e recupera a seleção enviada ao simulador (`Simulator.jsx`).

Componentes efetivamente reutilizados em páginas diferentes:

| Componente         | Exemplos de uso                               |
| ------------------ | --------------------------------------------- |
| `PageHeader`       | Visão geral, lista, detalhes, simulador e 404 |
| `SubscriptionCard` | Visão geral, lista e simulador                |
| `StatCard`         | Visão geral, detalhes e simulador             |
| `SearchField`      | Lista e simulador                             |
| `Feedback`         | Lista, detalhes e simulador                   |
| `Button`           | Lista, detalhes e simulador                   |
| `EmptyState`       | Visão geral, lista, simulador e 404           |
| `Tooltip`          | Categorias, valores convertidos e projeção    |
| `ConfirmDialog`    | Exclusão e restauração dos exemplos           |

## Dados simulados

`src/data/subscriptions.json` contém a carteira inicial. `src/data/rates.json` contém cotações **fictícias**, identificadas como demonstração na interface. O repositório local simula operações assíncronas com uma pequena espera, sem chamadas a servidor. As alterações ficam em `localStorage` com chave exclusiva desta versão. O botão “Restaurar exemplos” solicita confirmação antes de substituir os dados locais.

Os valores convertidos são arredondados em centavos; planos anuais são divididos por 12 no custo mensal equivalente. Apenas assinaturas ativas entram no resumo e no simulador. A simulação não altera a carteira, não cancela contratos e não representa reembolso. Não inclui impostos, reajustes ou taxas. As datas são informativas e não avançam automaticamente.

## Experiência de uso

A busca por nome ou categoria aceita palavras com ou sem acento e ignora diferenças entre maiúsculas e minúsculas. Os cartões exibem a data de cobrança cadastrada, permitindo entender a ordenação por data sem abrir cada plano. Em planos pausados, o rótulo indica apenas a data registrada.

Layout responsivo, navegação por teclado, link para pular ao conteúdo, campos rotulados, modal nativo com foco, indicadores de carregamento, mensagens de sucesso e erro, resultados vazios, tooltips e suporte a movimento reduzido. O formulário mostra o valor original à esquerda e sua prévia em reais à direita.

## Estrutura

```text
src/components/   Componentes reutilizáveis e layout
src/context/      Estado compartilhado da carteira
src/data/         Dados JSON de demonstração
src/lib/          Cálculos e validação
src/pages/        Páginas e fluxos
src/services/     Operações locais assíncronas
tests/            Testes de cálculo, persistência e integração React
```

Referências: [React](https://react.dev/) e [React Router](https://reactrouter.com/start/declarative/routing).

## Verificações automatizadas

`pnpm test` executa os testes de regras de negócio e os testes de integração React. Estes cobrem navegação, cadastro, edição, exclusão com confirmação, filtros, simulação mensal/anual, página 404, recuperação de dados corrompidos, falhas de armazenamento e tooltips por teclado. As operações de teste usam armazenamento isolado e não modificam os dados do navegador usado para demonstração.

Para executar separadamente, use `pnpm test:unit` ou `pnpm test:integration`. O teste com DOM simulado complementa, mas não substitui, a conferência visual no navegador.
