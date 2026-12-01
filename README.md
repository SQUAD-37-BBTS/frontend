# Orion — Frontend

Interface web em **React + TypeScript + Vite** para o inventário, contextualização e governança de ativos de IA (alinhada às diretrizes GDAIA). Consome a API REST do Orion para consolidação de indicadores executivos, enquadramento em trilhas de governança, gestão de responsáveis e controle de acesso por perfil.

---

## Stack e Design System

- **Core:** React, TypeScript e Vite (com linting via Oxlint — `.oxlintrc.json`)
- **UI e Estilização:** Tailwind CSS e **shadcn/ui** (`components.json`), com tipografia Calibri, formulários no padrão *filled* e tokens semânticos de cor centralizados em `src/index.css` registrados via `@theme inline`.
- **Roteamento e Sessão:** Configuração centralizada de rotas protegidas em `src/router.tsx` e contexto de autenticação em `src/contexts/` com renovação automática de sessão (*refresh token*).
- **Infraestrutura e Deploy:** Containerização via `Dockerfile` e configuração de hospedagem no **Firebase Hosting** (`firebase.json` e `.firebaserc`).

---

## Como rodar

### Pré-requisitos
- Node.js
- API **Orion Backend** em execução (localmente ou em ambiente publicado)

### Instalação e execução local

```bash
npm install
cp .env.example .env     # preencha as variáveis de ambiente (URL da API e integração de IA)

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

> **Nota (Vite):** As variáveis prefixadas com `VITE_` são incorporadas no momento do `build`. Ao alterar valores em ambientes publicados, gere um novo build antes do deploy.

---

## Estrutura do repositório

```text
frontend/
├── public/                # Arquivos estáticos públicos
├── src/
│   ├── assets/            # Recursos visuais e estáticos da aplicação
│   ├── components/        # Componentes de UI (shadcn/ui), header/sidebar, badges e modais
│   ├── contexts/          # Contextos globais (autenticação e sessão com refresh automático)
│   ├── hooks/             # Hooks customizados para consumo de dados da API
│   ├── lib/               # Utilitários e integração da sugestão de IA no questionário
│   ├── pages/             # Telas da aplicação (Login, Dashboard, Catálogo, Detalhe do Ativo, Responsáveis, Domínios e Auditoria)
│   ├── services/          # Camada de serviços e chamadas HTTP à API REST
│   ├── types/             # Tipagens TypeScript (DTOs de Ativos, Decisões, Trilhas, IA e Responsáveis)
│   ├── index.css          # Estilos globais, tipografia Calibri, padrão filled e tokens (--tone-*)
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
| `/login` | **Autenticação:** Login com e-mail e senha. Redireciona usuários já autenticados para `/`. |
| `/` | **Dashboard Executivo:** Indicadores gerais, criticidade operacional, filtro interativo por domínio, ativos recentes e distribuição das **Trilhas de Governança**. |
| `/catalogo-ativos` | **Catálogo de Ativos:** Listagem paginada com filtros (busca, domínio, situação, criticidade, uso de cloud e vínculo por pessoa) e acionamento de modal para cadastro de novo ativo. |
| `/catalogo-ativos/:id` | **Detalhe e Governança do Ativo:** Visão completa do ativo, edição de dados, vinculação de papéis (*Owner*, *Steward*, *Responsável Técnico* e *Consumidor*), preenchimento da contextualização (com salvamento de rascunho e **sugestão assistida por IA + card de recomendação**), consulta da trilha de enquadramento e histórico imutável de decisões. |
| `/responsaveis` | **Responsáveis e Usuários:** Consulta de colaboradores e modal de cadastro/edição (restrito a `Admin`) para registrar pessoas que podem acessar o sistema (com credenciais e perfil `Admin` ou `Usuario`) e assumir papéis nos ativos, além de ativação/inativação. |
| `/dominios` | **Domínios Organizacionais (Admin):** Criação, edição e remoção de domínios/áreas de negócio vinculados a um *Owner*. |
| `/auditoria` | **Trilha de Auditoria (Admin):** Consulta paginada dos registros imutáveis de criação, alteração e remoção no sistema, com filtros por tabela e usuário responsável. |

### Fluxos em Modais
- **Cadastro e Edição:** Modais para cadastrar novos ativos em `/catalogo-ativos`, registrar ou editar colaboradores/usuários em `/responsaveis` (fluxo `Admin`) e gerenciar áreas de negócio em `/dominios`.
- **Ações de Governança:** Modais dentro de `/catalogo-ativos/:id` para vinculação de papéis e registro de decisões.

> Tentativas de acesso direto via URL às rotas restritas (`/dominios`, `/auditoria`) por um perfil `Usuario` são interceptadas pela guarda de rotas em `src/router.tsx` e redirecionadas para `/`. Ações críticas protegidas no back-end (como registro de decisões) validam adicionalmente o vínculo de `Owner` no ativo, exibindo feedback na interface em caso de retorno `403 Forbidden`.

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
