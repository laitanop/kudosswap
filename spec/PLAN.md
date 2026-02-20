# KudosSwap -- Decentralized Exchange (DEX) Build Plan

## 1. Project Overview

KudosSwap is a non-custodial decentralized exchange built on EVM-compatible chains. Users swap ERC-20 tokens directly from their wallets using an automated market maker (AMM) model. Liquidity providers earn fees by depositing token pairs into pools.

### Core Value Props
- Permissionless token swaps with no intermediary
- Liquidity pools with fee-sharing for providers
- Transparent, auditable on-chain logic
- Modern, fast UI rivaling centralized exchanges

---

## 2. Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      Frontend (Next.js)                 │
│  Wallet connect · Swap UI · Pool mgmt · Analytics       │
└──────────────┬──────────────────────┬───────────────────┘
               │ ethers.js / wagmi    │ REST / WebSocket
               ▼                     ▼
┌──────────────────────┐  ┌──────────────────────────────┐
│   Smart Contracts    │  │      Backend (Node.js)        │
│   (Solidity/EVM)     │  │  Indexer · API · Price feed   │
│                      │  │  Analytics · Notifications    │
│  Factory             │  └──────────┬───────────────────┘
│  Router              │             │
│  Pair / Pool         │             ▼
│  Governance Token    │  ┌──────────────────────────────┐
│  Staking             │  │      Data Layer               │
│  Fee Distributor     │  │  PostgreSQL · Redis · TheGraph │
└──────────────────────┘  └──────────────────────────────┘
```

---

## 3. Technology Stack

| Layer            | Technology                                              |
|------------------|---------------------------------------------------------|
| Smart Contracts  | Solidity 0.8.x, Hardhat, OpenZeppelin                  |
| Testing/Audit    | Foundry (Forge), Slither, MythX                         |
| Frontend         | Next.js 14 (App Router), TypeScript, Tailwind CSS       |
| Wallet           | wagmi v2, viem, WalletConnect, RainbowKit               |
| Backend API      | Node.js, Express (or Fastify), TypeScript               |
| Indexing         | The Graph (subgraph) or custom event indexer             |
| Database         | PostgreSQL (analytics/history), Redis (cache/sessions)   |
| Infra            | Docker, GitHub Actions CI/CD, Vercel (FE), Railway (BE) |
| Monitoring       | Sentry, Grafana, PagerDuty                              |
| Chain Support    | Ethereum mainnet, Base, Arbitrum, Polygon (multi-chain)  |

---

## 4. Smart Contracts (Solidity)

### 4.1 Core Contracts

| Contract            | Purpose                                                  |
|---------------------|----------------------------------------------------------|
| `KudosFactory`    | Deploys new pair contracts, maintains registry           |
| `KudosPair`       | Holds reserves for a token pair, executes swaps          |
| `KudosRouter`     | User-facing entry point -- routes swaps, adds liquidity  |
| `KudosERC20`      | LP token minted to liquidity providers                   |
| `WETH`              | Wrapper for native ETH to make it ERC-20 compatible      |

### 4.2 Extended Contracts

| Contract            | Purpose                                                  |
|---------------------|----------------------------------------------------------|
| `KudosToken`      | Governance/utility token (KUDOS)                          |
| `StakingRewards`    | Stake KUDOS or LP tokens to earn rewards                  |
| `FeeCollector`      | Collects protocol fees, distributes to stakers           |
| `Multicall`         | Batch multiple read calls in a single RPC                |
| `TimelockController`| Governance delay for admin actions                       |

### 4.3 AMM Model

- Constant product formula: `x * y = k`
- 0.3% swap fee (0.25% to LPs, 0.05% to protocol)
- Flash swap support for arbitrage
- Price oracle via cumulative price tracking (TWAP)

### 4.4 Contract Development Phases

1. **Phase 1** -- Core AMM (Factory, Pair, Router, LP token)
2. **Phase 2** -- Governance token + staking
3. **Phase 3** -- Fee distribution + flash swaps
4. **Phase 4** -- Concentrated liquidity upgrade (v2)

---

## 5. Frontend (Next.js)

### 5.1 Pages & Features

| Page / Feature       | Description                                             |
|----------------------|---------------------------------------------------------|
| `/swap`              | Token swap interface with slippage control              |
| `/pools`             | Browse, create, and manage liquidity pools              |
| `/pool/[address]`    | Single pool detail -- TVL, volume, your position        |
| `/stake`             | Stake KUDOS / LP tokens for rewards                     |
| `/governance`        | Proposal listing, voting, delegation                    |
| `/portfolio`         | User positions, swap history, PnL tracking             |
| `/analytics`         | Protocol-wide TVL, volume, top pools, charts            |
| `/bridge`            | Cross-chain token bridging (Phase 3)                   |

### 5.2 Frontend Architecture

```
src/
├── app/                  # Next.js App Router pages
│   ├── swap/
│   ├── pools/
│   ├── stake/
│   ├── governance/
│   ├── portfolio/
│   └── analytics/
├── components/
│   ├── ui/               # Button, Modal, Input, Card, Toast
│   ├── swap/             # SwapCard, TokenSelector, SlippageSettings
│   ├── pool/             # PoolCard, AddLiquidity, RemoveLiquidity
│   ├── charts/           # TVL chart, Volume chart, Price chart
│   └── layout/           # Header, Footer, Sidebar, WalletButton
├── hooks/
│   ├── useSwap.ts        # Swap transaction logic
│   ├── usePool.ts        # Pool interactions
│   ├── usePrices.ts      # Token price feeds
│   └── useTokenList.ts   # Token registry
├── lib/
│   ├── contracts/        # ABIs + typed contract instances
│   ├── wagmi.ts          # Chain + wallet config
│   └── utils.ts          # Formatting, math helpers
├── stores/               # Zustand state management
└── types/                # Shared TypeScript types
```

### 5.3 Key Frontend Libraries

- **wagmi v2 + viem** -- Wallet connection, contract reads/writes
- **RainbowKit** -- Polished wallet connect modal
- **Zustand** -- Lightweight global state
- **Recharts** or **Lightweight Charts** -- Trading charts
- **React Query (TanStack)** -- Server state + caching
- **Framer Motion** -- Swap/pool animations
- **next-themes** -- Dark/light mode

---

## 6. Backend (Node.js)

### 6.1 Services

| Service               | Purpose                                                |
|-----------------------|--------------------------------------------------------|
| **API Server**        | REST + WebSocket endpoints for the frontend            |
| **Event Indexer**     | Listens to on-chain events, writes to Postgres         |
| **Price Service**     | Aggregates prices from pools, external oracles         |
| **Analytics Engine**  | Computes TVL, volume, APR, historical metrics          |
| **Notification Svc**  | Alerts for large swaps, pool creation, governance      |
| **Token List Svc**    | Curated + community token list with metadata           |

### 6.2 Backend Architecture

```
server/
├── src/
│   ├── api/
│   │   ├── routes/           # /swap, /pools, /tokens, /analytics
│   │   ├── middleware/       # Auth, rate limit, validation
│   │   └── websocket/       # Real-time price + trade feed
│   ├── indexer/
│   │   ├── listeners/        # Contract event listeners
│   │   ├── processors/       # Event processing + enrichment
│   │   └── sync.ts           # Historical backfill
│   ├── services/
│   │   ├── price.service.ts
│   │   ├── pool.service.ts
│   │   ├── analytics.service.ts
│   │   └── token.service.ts
│   ├── models/               # Sequelize / Prisma models
│   ├── jobs/                 # Bull queue background jobs
│   └── config/               # Chain configs, env
├── prisma/                   # Prisma schema + migrations
└── tests/
```

### 6.3 API Endpoints (Sample)

```
GET    /api/v1/tokens                  # Token list with metadata
GET    /api/v1/tokens/:address/price   # Current token price
GET    /api/v1/pools                   # All pools with TVL, volume
GET    /api/v1/pools/:address          # Pool detail
GET    /api/v1/pools/:address/history  # Historical TVL/volume
POST   /api/v1/swap/quote              # Get swap quote (off-chain calc)
GET    /api/v1/analytics/overview      # Protocol totals
GET    /api/v1/user/:address/positions # User LP positions
WS     /ws/prices                      # Real-time price stream
WS     /ws/trades                      # Real-time trade stream
```

### 6.4 Key Backend Libraries

- **Prisma** -- Type-safe ORM for PostgreSQL
- **Bull / BullMQ** -- Job queues for indexing + analytics
- **ethers.js v6** -- On-chain reads and event subscriptions
- **zod** -- Request/response validation
- **ioredis** -- Redis client for caching + pub/sub
- **Socket.IO** -- WebSocket server
- **winston** -- Structured logging
- **helmet + cors** -- Security middleware

---

## 7. Data Layer

### 7.1 PostgreSQL Schema (Core Tables)

- `tokens` -- address, name, symbol, decimals, logo
- `pools` -- pair address, token0, token1, reserves, fee tier
- `swaps` -- tx hash, pool, amounts, sender, timestamp
- `liquidity_events` -- mint/burn, amounts, provider, timestamp
- `pool_snapshots` -- hourly/daily TVL, volume, fees
- `user_positions` -- address, pool, LP balance, entry price
- `governance_proposals` -- id, proposer, description, votes, status

### 7.2 The Graph Subgraph

Custom subgraph for decentralized indexing:
- Entity mappings for Factory, Pair, Swap, Mint, Burn events
- Derived fields for TVL, volume, token prices
- Time-series aggregation (hourly, daily)

---

## 8. Security Plan

### 8.1 Smart Contract Security

| Step                  | Tool / Method                                          |
|-----------------------|--------------------------------------------------------|
| Unit tests            | Foundry (Forge) with fuzzing                           |
| Static analysis       | Slither, Aderyn                                        |
| Formal verification   | Certora / Halmos (critical paths)                      |
| Internal audit        | Line-by-line review of all external functions           |
| External audit        | Engage 1-2 firms (Trail of Bits, OpenZeppelin, etc.)   |
| Bug bounty            | Immunefi program post-launch                           |
| Upgrade strategy      | Immutable core, upgradeable periphery via proxy        |

### 8.2 Frontend Security

- CSP headers, sanitize all user inputs
- Domain-scoped wallet connections
- Transaction simulation before signing (Tenderly)
- Phishing protection -- verify contract addresses

### 8.3 Backend Security

- Rate limiting, API key rotation
- Input validation with zod on every endpoint
- No private keys on server -- read-only chain access
- Database parameterized queries (Prisma handles this)

---

## 9. Testing Strategy

| Layer          | Framework         | Coverage Target |
|----------------|-------------------|-----------------|
| Contracts      | Forge + Hardhat   | 95%+            |
| Contract fuzz  | Foundry fuzzing   | All swap paths  |
| Backend unit   | Jest / Vitest     | 85%+            |
| Backend integ  | Supertest         | All endpoints   |
| Frontend unit  | Vitest + RTL      | 80%+            |
| Frontend e2e   | Playwright        | Critical flows  |
| Gas profiling  | Forge gas reports | Every PR        |

---

## 10. DevOps & Infrastructure

### 10.1 Environments

| Environment | Chain              | Purpose                          |
|-------------|--------------------|----------------------------------|
| Local       | Hardhat node       | Development + fast iteration     |
| Testnet     | Sepolia / Base Goerli | Integration testing            |
| Staging     | Sepolia fork       | Pre-production validation        |
| Production  | Mainnet + L2s      | Live deployment                  |

### 10.2 CI/CD Pipeline

```
PR opened
  → Lint (Solhint, ESLint, Prettier)
  → Contract tests (Forge)
  → Backend tests (Jest)
  → Frontend tests (Vitest)
  → Gas report diff
  → Preview deploy (Vercel)

Merge to main
  → Deploy backend to staging
  → Deploy contracts to testnet
  → Smoke tests

Release tag
  → Deploy contracts to mainnet (multisig)
  → Deploy backend to production
  → Deploy frontend to production
  → Subgraph deploy
```

### 10.3 Monitoring

- **Tenderly** -- Contract monitoring, alerts on large swaps
- **Sentry** -- Frontend + backend error tracking
- **Grafana + Prometheus** -- API latency, indexer lag, DB metrics
- **Forta** -- On-chain threat detection bots
- **UptimeRobot** -- API + frontend availability

---

## 11. Additional Features (Suggested)

### 11.1 Phase 1 Additions
- **Token import by address** -- paste any ERC-20 address to trade
- **Price impact warnings** -- alert users on high-slippage swaps
- **Transaction history** -- per-wallet swap/LP history
- **Shareable swap links** -- pre-filled swap URLs

### 11.2 Phase 2 Additions
- **Limit orders** -- off-chain order book settled on-chain
- **Multi-hop routing** -- find best path across multiple pools
- **Referral program** -- fee rebates for referrers
- **Mobile-responsive PWA** -- installable progressive web app

### 11.3 Phase 3 Additions
- **Cross-chain swaps** -- bridge + swap via LayerZero / Wormhole
- **Concentrated liquidity (v3)** -- capital-efficient LP positions
- **Yield aggregator** -- auto-compound LP rewards
- **Governance (DAO)** -- on-chain proposals + voting with KUDOS token
- **SDK / API for integrators** -- let other apps embed KudosSwap

### 11.4 Phase 4 Additions
- **Perpetual futures** -- leveraged trading via virtual AMM
- **NFT position manager** -- LP positions as tradeable NFTs
- **Intent-based swaps** -- MEV-protected order flow
- **Account abstraction** -- gasless swaps via ERC-4337 paymaster

---

## 12. Project Structure (Monorepo)

```
kudosswap/
├── spec/                     # This folder -- specs and plans
├── contracts/                # Solidity smart contracts (Hardhat + Forge)
│   ├── src/
│   ├── test/
│   ├── script/
│   └── hardhat.config.ts
├── frontend/                 # Next.js application
│   ├── src/
│   ├── public/
│   └── next.config.js
├── server/                   # Node.js backend
│   ├── src/
│   ├── prisma/
│   └── tests/
├── subgraph/                 # The Graph subgraph
│   ├── src/
│   ├── schema.graphql
│   └── subgraph.yaml
├── packages/                 # Shared code
│   ├── sdk/                  # TypeScript SDK for integrators
│   ├── types/                # Shared types across FE/BE
│   └── config/               # Shared chain + token configs
├── .github/                  # CI/CD workflows
├── docker-compose.yml
├── turbo.json                # Turborepo config
└── package.json              # Root workspace
```

---

## 13. Milestone Timeline

| Milestone       | Scope                                          | Duration  |
|-----------------|------------------------------------------------|-----------|
| **M1: Core AMM**    | Factory, Pair, Router contracts + tests    | 3-4 weeks |
| **M2: Frontend v1** | Swap UI, wallet connect, pool management   | 3-4 weeks |
| **M3: Backend v1**  | Indexer, API, price service, analytics     | 2-3 weeks |
| **M4: Integration** | Connect all layers, testnet deployment     | 2 weeks   |
| **M5: Audit**       | Security audit, bug fixes, gas optimization| 3-4 weeks |
| **M6: Launch**      | Mainnet deploy, monitoring, documentation  | 1-2 weeks |
| **M7: Phase 2**     | Staking, governance, limit orders          | 4-6 weeks |
| **M8: Phase 3**     | Cross-chain, concentrated liquidity        | 6-8 weeks |

---

## 14. Open Decisions

- [ ] Target chain for initial launch (Ethereum L1 vs Base vs Arbitrum)
- [ ] Fee model -- fixed 0.3% or configurable per pool
- [ ] Governance token launch strategy (airdrop, liquidity mining, fair launch)
- [ ] Audit firm selection and budget
- [ ] Subgraph vs custom indexer (trade-offs: decentralization vs flexibility)
- [ ] Multi-chain from day one vs single-chain first
