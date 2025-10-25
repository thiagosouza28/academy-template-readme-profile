# MikroTik Hotspot Voucher Manager

Aplicação full-stack para gerenciamento de vouchers de hotspot MikroTik com sincronização automática via RouterOS API. O projeto foi construído com foco em UX moderna (glassmorphism + gradientes), suporte bilíngue e integração robusta entre funções serverless na Vercel e banco Cloudflare D1.

## Visão Geral

- **Frontend:** React + TypeScript + Tailwind CSS (Vite)
- **Backend:** Hono rodando em função serverless da Vercel (Node.js) com Cloudflare D1 via API HTTP
- **Banco:** Cloudflare D1 (SQLite)
- **Integração:** [`node-routeros`](https://github.com/truenas/node-routeros) para comunicação com o RouterOS
- **Design System:** Gradientes roxo/azul, cartões glassmorphism, ícones Lucide, notificações flutuantes e responsividade mobile-first.

## Estrutura do Projeto

```
.
├── apps
│   ├── backend        # Core da API (Hono + integração MikroTik + repositórios D1)
│   └── frontend       # SPA React + Tailwind + React Query
├── api                # Função serverless Vercel que publica o app Hono
├── package.json       # workspaces
└── README.md
```

## Configuração

### Pré-requisitos

- Node.js 18+
- Conta Cloudflare com banco D1 provisionado
- Roteador MikroTik com acesso via API habilitado

### Instalação

```bash
npm install
```

### Variáveis de Ambiente

Defina as variáveis a seguir no projeto da Vercel (ou em um arquivo `.env` ao rodar com `vercel dev`):

| Variável                       | Onde é usada | Descrição |
| ------------------------------ | ------------ | --------- |
| `MIKROTIK_IP`                  | API          | Endereço IP/host do roteador |
| `MIKROTIK_USERNAME`           | API          | Usuário administrativo do MikroTik |
| `MIKROTIK_PASSWORD`           | API          | Senha do usuário administrativo |
| `CLOUDFLARE_ACCOUNT_ID`       | API          | ID da conta Cloudflare que hospeda o D1 |
| `CLOUDFLARE_D1_DATABASE_ID`   | API          | ID do banco D1 (ex: UUID) |
| `CLOUDFLARE_API_TOKEN`        | API          | Token API com permissão `D1 Database -> Edit` |
| `VITE_API_BASE_URL`           | Frontend     | URL pública da API (ex: `https://seu-projeto.vercel.app`) — deixe vazio para usar o mesmo domínio

> 💡 A API utiliza a interface HTTP pública do D1, portanto não é necessário configurar bindings Workers.

### Executando em desenvolvimento

1. Instale dependências na raiz do monorepo:

   ```bash
   npm install
   ```

2. Suba a função serverless localmente com o CLI da Vercel (necessário `npm i -g vercel` ou `npx vercel dev`):

   ```bash
   npx vercel dev
   ```

   O endpoint será exposto em `http://localhost:3000/api/...`.

3. Em outro terminal, execute o frontend:

   ```bash
   cd apps/frontend
   npm run dev
   ```

   Certifique-se de definir `VITE_API_BASE_URL=http://localhost:3000` em um `.env.local` dentro de `apps/frontend` para que as chamadas apontem para a função local.

### Deploy na Vercel

1. Crie o banco D1 (pode usar o script `apps/backend/migrations/0001_init.sql`).
2. Gere um token API com permissão `Account.D1 -> Edit`.
3. Crie um projeto na Vercel apontando para este repositório. O arquivo `vercel.json` já configura o build da SPA e a função serverless.
4. Cadastre todas as variáveis listadas acima no dashboard da Vercel.
5. Faça o deploy (`git push` → a Vercel acionará build automático). O frontend será servido como site estático e as rotas `/api/*` serão atendidas pelo Hono.

## API HTTP

| Método | Rota                       | Descrição                                |
| ------ | -------------------------- | ---------------------------------------- |
| GET    | `/api/vouchers`            | Lista vouchers com filtros `q` e `status`|
| POST   | `/api/vouchers`            | Cria um novo voucher                     |
| PUT    | `/api/vouchers/:id`        | Atualiza dados/status do voucher         |
| DELETE | `/api/vouchers/:id`        | Remove um voucher                        |
| GET    | `/api/mikrotik/test`       | Testa conectividade com o MikroTik       |
| POST   | `/api/vouchers/:id/sync`   | Sincroniza voucher individual            |
| POST   | `/api/vouchers/sync-all`   | Sincroniza todos os vouchers ativos      |

Respostas de vouchers incluem campos derivados `dataLimitBytes` e `durationSeconds` para facilitar exibição e integração com o RouterOS.

## UI & Experiência

- Dashboard com métricas (total, ativos, inativos)
- Cartões glassmorphism com status visual e ações rápidas
- Modais para criação/edição com validações de formato (dados/duração)
- Notificações temporárias (sucesso/erro/info)
- Toggle de idioma (pt-BR / en-US)
- Indicadores de conectividade MikroTik com teste em tempo real
- Sincronização individual e em lote com feedback visual
- Prévia estática disponível em `apps/frontend/preview/index.html` para demonstrar o layout mesmo sem instalar dependências

## Banco de Dados

Tabela `vouchers` utilizada pelo D1:

```sql
CREATE TABLE vouchers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  device_id TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  data_limit TEXT NOT NULL,
  duration TEXT NOT NULL,
  username TEXT,
  is_active BOOLEAN DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Licença

MIT
