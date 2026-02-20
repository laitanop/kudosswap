# Deployment & DevOps Specification

## 1. Monorepo Setup

Package manager: **pnpm** with workspaces
Build orchestrator: **Turborepo**

```
kudosswap/
├── package.json          # Root workspace config
├── pnpm-workspace.yaml
├── turbo.json
├── contracts/            # Hardhat + Forge
├── frontend/             # Next.js
├── server/               # Node.js API + Indexer
├── subgraph/             # The Graph
└── packages/
    ├── sdk/              # Public SDK
    ├── types/            # Shared TypeScript types
    └── config/           # Chain + token configs
```

---

## 2. Environment Configuration

### Required Environment Variables

**Contracts:**
```
DEPLOYER_PRIVATE_KEY=       # Only used in deploy scripts, never committed
ETHERSCAN_API_KEY=          # Contract verification
ALCHEMY_API_KEY=            # RPC provider
```

**Frontend:**
```
NEXT_PUBLIC_CHAIN_ID=
NEXT_PUBLIC_FACTORY_ADDRESS=
NEXT_PUBLIC_ROUTER_ADDRESS=
NEXT_PUBLIC_WALLETCONNECT_ID=
NEXT_PUBLIC_API_URL=
```

**Backend:**
```
DATABASE_URL=
REDIS_URL=
RPC_URL_MAINNET=
RPC_URL_FALLBACK=
FACTORY_ADDRESS=
ROUTER_ADDRESS=
FACTORY_DEPLOY_BLOCK=
PORT=
```

---

## 3. Contract Deployment Flow

### Testnet
```bash
# 1. Compile
forge build

# 2. Run full test suite
forge test -vvv

# 3. Deploy to Sepolia
forge script script/Deploy.s.sol --rpc-url sepolia --broadcast --verify

# 4. Record deployed addresses
# → Automatically saved to deployments/sepolia.json
```

### Mainnet
```bash
# 1. Final audit checklist review
# 2. Gas estimation at current gas prices
# 3. Deploy via Safe multisig transaction
forge script script/Deploy.s.sol --rpc-url mainnet --broadcast --verify

# 4. Verify all contracts on Etherscan
# 5. Update frontend + backend env vars
# 6. Deploy subgraph
```

---

## 4. CI/CD Pipeline (GitHub Actions)

### On Pull Request
```yaml
jobs:
  contracts:
    - forge build
    - forge test
    - forge coverage (fail if < 95%)
    - slither analysis
    - gas snapshot diff

  frontend:
    - pnpm lint
    - pnpm type-check
    - pnpm test
    - Vercel preview deploy

  backend:
    - pnpm lint
    - pnpm type-check
    - pnpm test
    - Docker build smoke test
```

### On Merge to Main
```yaml
jobs:
  deploy-staging:
    - Deploy backend to staging (Railway / Render)
    - Run integration tests against staging
    - Deploy frontend to staging (Vercel)

  deploy-subgraph:
    - Deploy to hosted service (testnet)
```

### On Release Tag
```yaml
jobs:
  deploy-production:
    - Deploy backend to production
    - Deploy frontend to production
    - Deploy subgraph to production
    - Smoke tests
    - Notify team via Slack/Discord
```

---

## 5. Infrastructure

### Frontend
- **Vercel** -- automatic deploys from main branch
- CDN for static assets
- Edge functions for API routes if needed

### Backend
- **Railway** or **Render** for API server
- Separate process for indexer worker
- Separate process for BullMQ workers
- Auto-scaling based on CPU/memory

### Database
- **Supabase** or **Neon** for managed PostgreSQL
- **Upstash** or **Redis Cloud** for managed Redis
- Automated daily backups
- Read replicas for analytics queries (at scale)

### RPC Providers
- Primary: **Alchemy**
- Fallback: **Infura** or **QuickNode**
- Auto-failover on RPC errors

---

## 6. Monitoring & Alerting

| System          | Tool           | Alerts On                           |
|-----------------|----------------|--------------------------------------|
| Contracts       | Tenderly       | Large swaps, unusual activity        |
| Contracts       | Forta          | Governance attacks, exploit patterns |
| Frontend        | Sentry         | JS errors, failed transactions       |
| Frontend        | Vercel Analytics| Core Web Vitals regression          |
| Backend API     | Grafana        | Latency p99, error rate, throughput  |
| Backend Indexer | Custom metrics | Indexer lag, missed events           |
| Database        | Provider alerts| Connection pool, query latency       |
| Uptime          | UptimeRobot    | API and frontend availability        |

---

## 7. Docker Setup

```dockerfile
# Backend Dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN corepack enable && pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma
EXPOSE 3001
CMD ["node", "dist/server.js"]
```

```yaml
# docker-compose.yml (local dev)
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_DB: kudosswap
      POSTGRES_PASSWORD: dev
    ports: ["5432:5432"]

  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]

  api:
    build: ./server
    depends_on: [postgres, redis]
    ports: ["3001:3001"]
    environment:
      DATABASE_URL: postgresql://postgres:dev@postgres:5432/kudosswap
      REDIS_URL: redis://redis:6379

  indexer:
    build: ./server
    command: ["node", "dist/indexer.js"]
    depends_on: [postgres, redis]
```
