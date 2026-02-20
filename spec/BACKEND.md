# Backend Specification

## Tech Stack
- Node.js 20+ with TypeScript
- Fastify (preferred over Express for performance) or Express
- Prisma ORM + PostgreSQL
- Redis (ioredis) for caching + pub/sub
- BullMQ for background job queues
- ethers.js v6 for on-chain interaction
- Socket.IO for real-time WebSocket feeds
- zod for request validation
- winston for structured logging

---

## Service Architecture

```
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│  API Server  │   │   Indexer    │   │   Workers    │
│  (Fastify)   │   │  (ethers.js) │   │  (BullMQ)   │
│  REST + WS   │   │  event sub   │   │  analytics   │
└──────┬───────┘   └──────┬───────┘   └──────┬───────┘
       │                  │                   │
       ▼                  ▼                   ▼
  ┌─────────────────────────────────────────────────┐
  │              PostgreSQL + Redis                  │
  └─────────────────────────────────────────────────┘
```

All services run as separate processes (can be separate containers).

---

## API Endpoints

### Tokens
```
GET  /api/v1/tokens                    → Token[]
GET  /api/v1/tokens/:address           → Token
GET  /api/v1/tokens/:address/price     → { price, change24h }
GET  /api/v1/tokens/search?q=          → Token[]
```

### Pools
```
GET  /api/v1/pools                     → Pool[] (paginated, sortable)
GET  /api/v1/pools/:address            → PoolDetail
GET  /api/v1/pools/:address/swaps      → Swap[] (paginated)
GET  /api/v1/pools/:address/chart      → ChartDataPoint[]
     ?interval=hour|day&range=24h|7d|30d|all
```

### Swap
```
POST /api/v1/swap/quote                → { amountOut, priceImpact, route, gas }
     body: { tokenIn, tokenOut, amountIn }
GET  /api/v1/swap/route                → { path, pools, amounts }
     ?tokenIn=&tokenOut=&amountIn=
```

### User
```
GET  /api/v1/user/:address/positions   → LPPosition[]
GET  /api/v1/user/:address/swaps       → SwapHistory[]
GET  /api/v1/user/:address/rewards     → StakingReward[]
```

### Analytics
```
GET  /api/v1/analytics/overview        → { tvl, volume24h, fees24h, txCount24h }
GET  /api/v1/analytics/tvl             → TimeSeriesData[]
GET  /api/v1/analytics/volume          → TimeSeriesData[]
GET  /api/v1/analytics/top-pools       → PoolSummary[]
GET  /api/v1/analytics/top-tokens      → TokenSummary[]
```

### WebSocket Events
```
ws://host/ws
  → subscribe: { channel: "prices", tokens: ["0x..."] }
  → subscribe: { channel: "trades", pool: "0x..." }
  → subscribe: { channel: "blocks" }

  ← price_update: { token, price, timestamp }
  ← new_trade: { pool, amountIn, amountOut, sender, txHash }
  ← new_block: { number, timestamp }
```

---

## Event Indexer

### Listened Events
| Contract       | Event                | Action                            |
|---------------|----------------------|-----------------------------------|
| Factory       | `PairCreated`        | Register new pool in DB           |
| Pair          | `Swap`               | Record swap, update prices        |
| Pair          | `Mint`               | Record liquidity add              |
| Pair          | `Burn`               | Record liquidity remove           |
| Pair          | `Sync`               | Update pool reserves              |
| StakingRewards| `Staked`             | Track user stake                  |
| StakingRewards| `Withdrawn`          | Track user unstake                |
| StakingRewards| `RewardPaid`         | Track reward claim                |

### Backfill Strategy
- On first boot, scan from contract deploy block to current
- Process in batches of 2000 blocks
- Track last-indexed block per contract in DB
- Resume from last checkpoint on restart

---

## Database Schema (Prisma)

```prisma
model Token {
  address    String   @id
  name       String
  symbol     String
  decimals   Int
  logoUrl    String?
  priceUsd   Float    @default(0)
  volume24h  Float    @default(0)
  createdAt  DateTime @default(now())
}

model Pool {
  address       String   @id
  token0        String
  token1        String
  reserve0      String
  reserve1      String
  totalSupply   String
  tvlUsd        Float    @default(0)
  volume24hUsd  Float    @default(0)
  fees24hUsd    Float    @default(0)
  createdBlock  Int
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

model Swap {
  id          String   @id @default(cuid())
  txHash      String
  logIndex    Int
  pool        String
  sender      String
  amount0In   String
  amount1In   String
  amount0Out  String
  amount1Out  String
  amountUsd   Float
  timestamp   DateTime
  blockNumber Int

  @@index([pool, timestamp])
  @@index([sender, timestamp])
}

model PoolSnapshot {
  id        String   @id @default(cuid())
  pool      String
  tvlUsd    Float
  volumeUsd Float
  feesUsd   Float
  timestamp DateTime
  period    String   // "hour" | "day"

  @@index([pool, period, timestamp])
}

model IndexerState {
  contractAddress String @id
  lastBlock       Int
  updatedAt       DateTime @updatedAt
}
```

---

## Background Jobs (BullMQ)

| Queue                | Schedule   | Purpose                             |
|----------------------|-----------|--------------------------------------|
| `snapshot-pools`     | Every hour | Snapshot TVL/volume for all pools   |
| `update-prices`      | Every 30s  | Refresh token prices                |
| `compute-analytics`  | Every 5m   | Aggregate protocol-wide metrics     |
| `cleanup-old-data`   | Daily      | Prune snapshots older than 1 year   |
| `sync-token-list`    | Every 6h   | Pull latest token metadata          |

---

## Caching Strategy (Redis)

| Key Pattern              | TTL    | Purpose                          |
|--------------------------|--------|----------------------------------|
| `token:price:{addr}`     | 30s    | Token price cache                |
| `pool:data:{addr}`       | 60s    | Pool reserves + stats            |
| `analytics:overview`     | 5min   | Protocol totals                  |
| `quote:{hash}`           | 15s    | Swap quote result                |
| `token:list`             | 6hr    | Full token list                  |

---

## Error Handling

- All endpoints return consistent error shape:
  `{ error: { code: string, message: string, details?: any } }`
- HTTP status codes: 400 (validation), 404 (not found), 429 (rate limit), 500 (server)
- RPC failures trigger automatic retry with exponential backoff
- Indexer failures are logged and retried; gap detection on restart

---

## Rate Limiting

| Endpoint Pattern     | Limit              |
|---------------------|--------------------|
| `/api/v1/*`         | 100 req/min/IP     |
| `/api/v1/swap/quote`| 30 req/min/IP      |
| WebSocket           | 10 subscriptions   |
