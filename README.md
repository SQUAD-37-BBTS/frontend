# Orion — Frontend

Interface web em **React + TypeScript + Vite** para o inventário, contextualização e governança de ativos de IA (alinhada às diretrizes GDAIA). Consome a API REST do Orion para consolidação de indicadores executivos, enquadramento em trilhas de governança, gestão de responsáveis e controle de acesso por perfil.

---

## Stack e Design System

- **Core:** React, TypeScript e Vite (com linting via Oxlint — `.oxlintrc.json`)
- **UI e Estilização:** Tailwind CSS e **shadcn/ui** (`components.json`), com tipografia **Gabarito** (títulos e botões) e **Source Sans 3** (texto), instaladas via `@fontsource-variable`, e tokens semânticos de cor centralizados em `src/index.css` registrados via `@theme inline`. Veja [Identidade visual](#identidade-visual).
- **Roteamento e Sessão:** Configuração centralizada de rotas protegidas em `src/router.tsx` e contexto de autenticação em `src/contexts/` com renovação automática de sessão (*refresh token*).
- **Infraestrutura e Deploy:** Containerização via `Dockerfile` e configuração de hospedagem no **Firebase Hosting** (`firebase.json` e `.firebaserc`).

---

## Identidade visual

O nome Orion dá o tema da interface: as **Três Marias**, o cinturão da constelação, representam os três passos de governança de um ativo.

| Estrela | Acende quando |
| :--- | :--- |
| **Owner** | O ativo tem um Owner com conta ativa |
| **Questionário** | Todas as respostas exigidas foram salvas |
| **Decisão** | O ativo foi aprovado ou teve o risco aceito e passou a Inventariado |

As estrelas são usadas só com esse sentido e sempre com texto ao lado. Os componentes ficam em `src/components/marca/`, e a regra de cada passo, em `src/lib/andamento.ts`.

**Cores.** Use os tokens de `src/index.css`, não valores fixos nas telas:

| Token | Uso |
| :--- | :--- |
| `--tinta` (`#141b4d`) | Texto e base dos cinzas |
| `--azul` (`#3f55f6`) | Ações e destaques sobre o branco |
| `--luz` (`#fdf429`) | Ações e estrelas acesas sobre o azul |
| `--tone-sucesso`, `--tone-atencao`, `--tone-perigo` | Estados, sempre acompanhados de texto |

O atributo `data-tom="azul"` inverte as cores de uma área: fundo azul, texto branco e botões amarelos. Ele é usado no topo do Dashboard, do detalhe do ativo e da Ajuda, no login e nas telas de erro.

**Componentes.** Antes de criar um novo, veja `src/components/common/`:

- **Estrutura da página:** `PageHeader`, `Conteudo`, `Campo` (faixa azul) e `Secao`.
- **Listas:** `DataTable`, usada com o hook `useListaPaginada`. No celular, cada linha vira um bloco.
- **Formulários:** `FormDialog` com `useFormulario`, que pede confirmação antes de descartar o que foi preenchido. Use `EscolhaField` para poucas opções, `SelectField` para listas maiores e `BuscaField` para registros da API.
- **Mensagens:** `avisar` e `alertar` (`src/lib/avisos.ts`) para avisos no topo, `ErroBanner` junto do que falhou, `ConfirmarDialog` para ações sem volta e `Mensagem` para listas vazias.

**Movimento.** As animações usam apenas CSS e as transições de página do React Router, sem biblioteca adicional. Elas são desativadas quando o sistema operacional pede movimento reduzido.

---

## Como rodar

### Pré-requisitos
- Node.js
- API **Orion Backend** em execução (localmente ou em ambiente publicado)

### Instalação e execução local

```bash
npm install
cp .env.example .env     # preencha a URL da API

npm run dev              # servidor de desenvolvimento (http://localhost:5173)
```

### Build de produção

```bash
npm run build            # compilação TypeScript e geração do bundle Vite
```

---

## Variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto tomando como base o arquivo `.env.example` disponível no repositório:

| Variável | Descrição |
| :--- | :--- |
| `VITE_API_URL` | URL base da API REST do Orion Backend (ex.: `http://localhost:3000`) |
| `VITE_API_TIMEOUT_MS` | Opcional. Tempo máximo de espera por requisição, em milissegundos |

> **Ordem de deploy:** publique o backend antes do frontend. A API recusa com `400` os parâmetros que não conhece, e as telas usam filtros novos de `/ativos` e `/auditoria`.

> **Nota (Vite):** As variáveis prefixadas com `VITE_` são incorporadas no momento do `build`. Ao alterar valores em ambientes publicados, gere um novo build antes do deploy.

---

## Estrutura do repositório

```text
frontend/
├── public/                # Arquivos estáticos públicos
├── src/
│   ├── assets/            # Recursos visuais e estáticos da aplicação
│   ├── components/        # Componentes da interface
│   │   ├── auth/          # Proteção de rotas por sessão e perfil
│   │   ├── common/        # Componentes compartilhados entre as telas
│   │   ├── layout/        # Menu lateral, cabeçalho e pendências
│   │   ├── marca/         # Três Marias e constelação
│   │   └── ui/            # Componentes base (shadcn/ui)
│   ├── contexts/          # Contextos globais (autenticação e sessão com refresh automático)
│   ├── hooks/             # Hooks customizados para consumo de dados da API
│   ├── lib/               # Andamento do ativo, regras do questionário, filtros do catálogo, rótulos da auditoria e avisos
│   ├── pages/             # Telas da aplicação (Login, Dashboard, Catálogo, Detalhe do Ativo, Responsáveis, Domínios, Modelos e Tecnologias, Auditoria, Minha Conta e Ajuda)
│   ├── services/          # Camada de serviços e chamadas HTTP à API REST
│   ├── types/             # Tipagens TypeScript (DTOs de Ativos, Decisões, Trilhas, IA e Responsáveis)
│   ├── index.css          # Tokens de cor, tipografia, animações e estilos globais
│   ├── main.tsx           # Ponto de entrada da aplicação React
│   └── router.tsx         # Definição de rotas e proteção por perfil
├── .env.example           # Modelo de variáveis de ambiente necessárias
├── .oxlintrc.json         # Configuração de regras do Oxlint
├── components.json        # Configuração dos componentes shadcn/ui
├── Dockerfile             # Build containerizado da aplicação
├── firebase.json          # Configuração de deploy no Firebase Hosting
└── vite.config.ts         # Configuração do bundler Vite
```

---

## Telas, Modais e Controle de Acesso (RBAC)

A interface adapta os elementos exibidos e protege as rotas (`src/router.tsx`) conforme a autenticação e o papel do usuário (`Usuario` ou `Admin`).

| Rota | Módulo / Funcionalidade |
| :--- | :--- |
| `/login` | **Autenticação:** Login com e-mail e senha. Redireciona usuários já autenticados para `/` e devolve quem perdeu a sessão à tela em que estava. |
| `/` | **Dashboard Executivo:** Quantos ativos em uso estão inventariados e o que falta aos demais, filtro por domínio, ativos da pessoa em andamento, ativos recentes e distribuição por criticidade, **Trilha de Governança** e domínio. Os indicadores abrem o catálogo já filtrado. |
| `/catalogo-ativos` | **Catálogo de Ativos:** Listagem paginada com atalhos (meus ativos, sem Owner, questionário incompleto e aguardando decisão), filtros (busca, domínio, situação, criticidade, trilha, pessoa e papel, uso de cloud) guardados na URL e modal em etapas para cadastro de novo ativo. |
| `/catalogo-ativos/:id` | **Detalhe e Governança do Ativo:** Progresso e próximo passo, dados do ativo em abas, edição, descontinuação e remoção (`Admin`), vinculação de papéis (*Owner*, *Steward*, *Responsável Técnico* e *Consumidor*), preenchimento da contextualização (com salvamento de rascunho e **sugestão assistida por IA + card de recomendação**), consulta da trilha de enquadramento (definida por `Admin`) e histórico imutável de decisões. |
| `/responsaveis` | **Responsáveis e Usuários:** Consulta de colaboradores e modal de cadastro/edição (restrito a `Admin`) para registrar pessoas que podem acessar o sistema (com credenciais e perfil `Admin` ou `Usuario`) e assumir papéis nos ativos, além de ativação/inativação com aviso dos ativos que ficarão sem *Owner*. |
| `/dominios` | **Domínios Organizacionais (Admin):** Criação, edição e remoção de domínios/áreas de negócio vinculados a um *Owner*. |
| `/modelos-tecnologias` | **Modelos e Tecnologias (Admin):** Catálogo de modelos fundacionais (situação, restrições de uso, vigência e revisão) e de tecnologias. |
| `/auditoria` | **Trilha de Auditoria (Admin):** Consulta paginada dos registros imutáveis de criação, alteração e remoção no sistema, agrupados por dia, com filtros por tipo, usuário e período (com atalhos de 7 e 30 dias) e comparação do antes e depois. |
| `/minha-conta` | **Minha Conta:** Dados da pessoa autenticada e troca de senha. |
| `/ajuda` | **Ajuda:** O caminho do ativo, de Rascunho a Inventariado, e orientações por assunto. |

### Fluxos em Modais
- **Cadastro e Edição:** Modais para cadastrar novos ativos em `/catalogo-ativos`, registrar ou editar colaboradores/usuários em `/responsaveis` (fluxo `Admin`) e gerenciar áreas de negócio em `/dominios`.
- **Ações de Governança:** Modais dentro de `/catalogo-ativos/:id` para vinculação de papéis e registro de decisões.

> Tentativas de acesso direto via URL às rotas restritas (`/dominios`, `/modelos-tecnologias`, `/auditoria`) por um perfil `Usuario` são interceptadas pela guarda de rotas em `src/router.tsx` e redirecionadas para `/`. Ações críticas protegidas no back-end (como registro de decisões) validam adicionalmente o vínculo de `Owner` no ativo, exibindo feedback na interface em caso de retorno `403 Forbidden`.

---

## Autenticação e Sessão

- **Tokens e Refresh Automático:** Após o login (`POST /auth/login`), a aplicação gerencia os tokens de acesso e renova a sessão automaticamente via *refresh token* (`src/contexts/`) antes de encerrar a sessão e redirecionar para `/login` em caso de expiração.

---

## Roteiro de uso na interface

1. **Acesso inicial (`/login`):** Entre com uma conta `Admin` criada no back-end.
2. **Cadastro de Responsáveis (`/responsaveis`):** Como `Admin`, abra o modal de cadastro para registrar colaboradores com nome, e-mail, senha, área e perfil de acesso (`Admin` ou `Usuario`), habilitando-os tanto para acessar o sistema quanto para assumir papéis nos ativos.
3. **Configuração de Domínios (`/dominios`):** Crie os domínios organizacionais vinculando um *Owner* ativo.
4. **Gestão de Ativos (`/catalogo-ativos` e `/catalogo-ativos/:id`):** Cadastre um novo ativo pelo modal de criação, acesse sua página de detalhes, vincule os papéis de governança, preencha a contextualização (com apoio da sugestão de IA), acompanhe a trilha de enquadramento e registre decisões formais.
5. **Monitoramento e Auditoria (`/` e `/auditoria`):** Acompanhe a consolidação das trilhas e pendências no **Dashboard** e rastreie todas as movimentações na **Trilha de Auditoria**.
