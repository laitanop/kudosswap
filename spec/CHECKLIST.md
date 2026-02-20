# KudosSwap -- Build Checklist

> Derived from `PLAN.md`. Check off each item as it's completed.

---

## Phase 1: Foundation

### 1.1 Project Setup
- [x] Initialize monorepo with pnpm workspaces
- [x] Configure Turborepo (`turbo.json`)
- [x] Create `packages/types` shared TypeScript types
- [x] Create `packages/config` shared chain + token configs
- [x] Set up root ESLint, Prettier, `.editorconfig`
- [x] Set up `.env.example` files for each workspace
- [x] Initialize git repo + `.gitignore`
- [ ] Create `docker-compose.yml` (Postgres, Redis)

### 1.2 CI/CD
- [ ] GitHub Actions workflow: lint on PR
- [ ] GitHub Actions workflow: contract tests on PR
- [ ] GitHub Actions workflow: backend tests on PR
- [ ] GitHub Actions workflow: frontend tests on PR
- [ ] GitHub Actions workflow: gas report diff on PR
- [ ] Vercel project linked for frontend preview deploys
- [ ] Staging deploy pipeline on merge to main
- [ ] Production deploy pipeline on release tag

---

## Phase 2: Smart Contracts

### 2.1 Dev Environment
- [ ] Initialize Hardhat project in `contracts/`
- [ ] Configure Foundry (Forge) alongside Hardhat
- [ ] Install OpenZeppelin contracts
- [ ] Configure Solhint linter
- [ ] Set up deploy scripts (`script/Deploy.s.sol`)
- [ ] Create `deployments/` folder for address tracking

### 2.2 Core Contracts
- [ ] `KudosERC20` -- LP token with EIP-2612 permit
- [ ] `KudosFactory` -- pair deployer + registry
- [ ] `KudosPair` -- reserves, swap, mint, burn, sync, skim
- [ ] `KudosRouter` -- swapExactTokensForTokens
- [ ] `KudosRouter` -- swapTokensForExactTokens
- [ ] `KudosRouter` -- swapExactETHForTokens / swapTokensForExactETH
- [ ] `KudosRouter` -- addLiquidity / addLiquidityETH
- [ ] `KudosRouter` -- removeLiquidity / removeLiquidityETH
- [ ] `KudosRouter` -- removeLiquidityWithPermit
- [ ] `KudosRouter` -- getAmountsOut / getAmountsIn
- [ ] `WETH` wrapper contract
- [ ] `Multicall` for batched reads

### 2.3 Contract Testing
- [ ] Unit tests for KudosERC20 (mint, burn, permit)
- [ ] Unit tests for KudosFactory (createPair, duplicate rejection)
- [ ] Unit tests for KudosPair (swap invariant, mint/burn math)
- [ ] Unit tests for KudosRouter (all swap variants)
- [ ] Unit tests for KudosRouter (add/remove liquidity variants)
- [ ] Fuzz tests for swap math edge cases
- [ ] Fuzz tests for mint/burn with extreme values
- [ ] Invariant tests: `k` never decreases after swap
- [ ] Invariant tests: LP supply consistent with reserves
- [ ] Gas benchmark report generation
- [ ] Coverage report generation (target: 95%+)
- [ ] Fork tests against mainnet state

### 2.4 Contract Security
- [ ] Run Slither static analysis -- fix all highs/mediums
- [ ] Run Aderyn static analysis
- [ ] Internal line-by-line audit of all external functions
- [ ] Verify checks-effects-interactions pattern everywhere
- [ ] Verify SafeERC20 usage on all token transfers
- [ ] Verify deadline enforcement on all Router functions
- [ ] Verify minimum liquidity lock on first deposit
- [ ] Fee-on-transfer token handling tested
- [ ] Flash swap callback validates repayment

### 2.5 Testnet Deployment
- [ ] Deploy to Sepolia
- [ ] Verify all contracts on Etherscan
- [ ] Create test pools with test tokens
- [ ] Smoke test swaps and liquidity operations
- [ ] Record deployed addresses to `deployments/sepolia.json`

---

## Phase 3: Backend

### 3.1 Dev Environment
- [ ] Initialize Node.js project in `server/`
- [ ] Configure TypeScript
- [ ] Set up Fastify (or Express) with middleware
- [ ] Install and configure Prisma
- [ ] Define Prisma schema (tokens, pools, swaps, snapshots, indexer_state)
- [ ] Run initial migration
- [ ] Set up Redis connection (ioredis)
- [ ] Set up BullMQ job queues
- [ ] Configure winston logging
- [ ] Set up Jest/Vitest for testing

### 3.2 Event Indexer
- [ ] Factory `PairCreated` listener
- [ ] Pair `Swap` event listener
- [ ] Pair `Mint` event listener
- [ ] Pair `Burn` event listener
- [ ] Pair `Sync` event listener
- [ ] Historical backfill from deploy block
- [ ] Block checkpoint tracking (resume on restart)
- [ ] Gap detection and re-sync
- [ ] RPC failover on provider errors
- [ ] Indexer health check endpoint

### 3.3 API Endpoints
- [ ] `GET /api/v1/tokens` -- token list with metadata
- [ ] `GET /api/v1/tokens/:address` -- single token
- [ ] `GET /api/v1/tokens/:address/price` -- current price
- [ ] `GET /api/v1/tokens/search` -- search by name/symbol
- [ ] `GET /api/v1/pools` -- all pools (paginated, sortable)
- [ ] `GET /api/v1/pools/:address` -- pool detail
- [ ] `GET /api/v1/pools/:address/swaps` -- pool swap history
- [ ] `GET /api/v1/pools/:address/chart` -- pool chart data
- [ ] `POST /api/v1/swap/quote` -- off-chain swap quote
- [ ] `GET /api/v1/swap/route` -- best route calculation
- [ ] `GET /api/v1/user/:address/positions` -- user LP positions
- [ ] `GET /api/v1/user/:address/swaps` -- user swap history
- [ ] `GET /api/v1/analytics/overview` -- protocol totals
- [ ] `GET /api/v1/analytics/tvl` -- TVL time series
- [ ] `GET /api/v1/analytics/volume` -- volume time series
- [ ] `GET /api/v1/analytics/top-pools` -- top pools
- [ ] `GET /api/v1/analytics/top-tokens` -- top tokens

### 3.4 WebSocket
- [ ] Socket.IO server setup
- [ ] `prices` channel -- real-time token price updates
- [ ] `trades` channel -- real-time swap feed per pool
- [ ] `blocks` channel -- new block notifications
- [ ] Subscription management (subscribe/unsubscribe)

### 3.5 Background Jobs
- [ ] `snapshot-pools` -- hourly pool snapshots
- [ ] `update-prices` -- refresh token prices every 30s
- [ ] `compute-analytics` -- aggregate protocol metrics every 5m
- [ ] `cleanup-old-data` -- prune old snapshots daily
- [ ] `sync-token-list` -- pull latest token metadata every 6h

### 3.6 Caching (Redis)
- [ ] Token price cache (30s TTL)
- [ ] Pool data cache (60s TTL)
- [ ] Analytics overview cache (5min TTL)
- [ ] Swap quote cache (15s TTL)
- [ ] Token list cache (6hr TTL)

### 3.7 Backend Security
- [ ] Rate limiting per IP (100 req/min general, 30 req/min quotes)
- [ ] zod validation on every endpoint
- [ ] CORS restricted to frontend origins
- [ ] Helmet middleware enabled
- [ ] No private keys on server (read-only chain access)

### 3.8 Backend Testing
- [ ] Unit tests for price service
- [ ] Unit tests for pool service
- [ ] Unit tests for analytics service
- [ ] Integration tests for all API endpoints (Supertest)
- [ ] Indexer event processing tests
- [ ] Coverage target: 85%+

---

## Phase 4: Frontend

### 4.1 Dev Environment
- [x] Initialize Next.js 14 project in `frontend/`
- [x] Configure TypeScript + Tailwind CSS
- [ ] Install and configure shadcn/ui
- [ ] Set up wagmi v2 + viem + RainbowKit
- [ ] Configure TanStack Query
- [ ] Set up Zustand stores
- [ ] Set up Vitest + React Testing Library
- [ ] Configure next-themes (dark/light mode)
- [ ] Import contract ABIs from `packages/types`

### 4.2 Layout & Shared Components
- [ ] `Header` -- logo, nav links, network selector, wallet button
- [ ] `Footer` -- links, social, version
- [ ] `WalletButton` -- connect/disconnect, address/balance display
- [ ] `TokenSelector` modal -- search, favorites, import by address
- [ ] `TransactionModal` -- pending/submitted/confirmed states
- [ ] `NetworkBanner` -- wrong chain warning + switch button
- [ ] `Toast` -- transaction notifications
- [ ] `Skeleton` -- loading placeholders
- [ ] Responsive layout (mobile / tablet / desktop)
- [ ] Dark mode / light mode toggle

### 4.3 Swap Page (`/swap`)
- [ ] Token input (from) with balance + MAX button
- [ ] Token output (to) with estimated amount
- [ ] Swap direction toggle
- [ ] Token selector integration
- [ ] Price display (exchange rate)
- [ ] Price impact indicator (green/yellow/red)
- [ ] Slippage settings (0.1%, 0.5%, 1%, custom)
- [ ] Transaction deadline setting
- [ ] Route visualization (multi-hop path)
- [ ] Swap button states: Connect Wallet -> Approve -> Swap -> Pending -> Done
- [ ] Debounced quote fetching (300ms)
- [ ] Auto-refresh quotes every 15s
- [ ] Recent transactions drawer
- [ ] Optimistic UI on tx submission
- [ ] Toast on tx confirmation

### 4.4 Pools Page (`/pools`)
- [ ] Pool list with search and sort (TVL, volume, APR)
- [ ] Filter: All / My Positions / Top Gainers
- [ ] Pool card: token pair icons, TVL, 24h volume, 7d fees, APR
- [ ] "Create Pool" button + flow
- [ ] "Add Liquidity" shortcut per pool

### 4.5 Pool Detail (`/pool/[address]`)
- [ ] Pool stats: TVL, 24h volume, 24h fees, APR
- [ ] TVL and volume charts (24h / 7d / 30d / All)
- [ ] Your position: LP tokens, share %, token amounts, fees earned
- [ ] Add liquidity panel
- [ ] Remove liquidity panel
- [ ] Recent swaps table
- [ ] Link to block explorer

### 4.6 Stake Page (`/stake`)
- [ ] Available staking pools with APR
- [ ] Stake / Unstake panel
- [ ] Earned rewards + Claim button
- [ ] Staking stats: total staked, your share, time staked

### 4.7 Analytics Page (`/analytics`)
- [ ] Protocol overview: total TVL, 24h volume, 24h fees
- [ ] TVL chart over time
- [ ] Volume chart over time
- [ ] Top pools table (sortable)
- [ ] Top tokens table (price, volume, TVL)
- [ ] Recent large swaps feed

### 4.8 Portfolio Page (`/portfolio`)
- [ ] Connected wallet summary: total value, PnL
- [ ] LP positions with individual performance
- [ ] Swap history with explorer links
- [ ] Claimable rewards summary

### 4.9 Frontend Testing
- [ ] Unit tests for swap hooks
- [ ] Unit tests for pool hooks
- [ ] Unit tests for utility functions
- [ ] Component tests for SwapCard
- [ ] Component tests for TokenSelector
- [ ] Component tests for PoolCard
- [ ] E2E test: complete swap flow (Playwright)
- [ ] E2E test: add/remove liquidity flow (Playwright)
- [ ] E2E test: wallet connect/disconnect (Playwright)
- [ ] Coverage target: 80%+

### 4.10 Accessibility
- [ ] Keyboard navigation on swap form
- [ ] Screen reader labels on all interactive elements
- [ ] Color contrast AA compliant
- [ ] Reduced motion support
- [ ] Focus management on modal open/close

---

## Phase 5: Integration & Testnet

### 5.1 End-to-End Integration
- [ ] Frontend connects to testnet contracts
- [ ] Frontend fetches data from backend API
- [ ] WebSocket price feed displays in swap UI
- [ ] Indexer processes events from testnet contracts
- [ ] Analytics page reflects real testnet data
- [ ] Portfolio page shows user positions from testnet

### 5.2 Subgraph (Optional)
- [ ] Define `schema.graphql` entities
- [ ] Write event handlers for Factory, Pair events
- [ ] Deploy subgraph to testnet
- [ ] Frontend queries subgraph for pool/token data
- [ ] Compare subgraph data with custom indexer data

### 5.3 Testnet QA
- [ ] Swap tokens (exact in, exact out)
- [ ] Swap ETH for tokens and tokens for ETH
- [ ] Add liquidity to existing pool
- [ ] Create new pool
- [ ] Remove liquidity (partial and full)
- [ ] Multi-hop swap through 2+ pools
- [ ] Verify price impact warnings trigger correctly
- [ ] Verify slippage protection works
- [ ] Verify deadline expiration reverts transaction
- [ ] Test with multiple wallets (MetaMask, WalletConnect, Coinbase)
- [ ] Test on mobile browsers
- [ ] Test dark mode / light mode

---

## Phase 6: Security & Audit

### 6.1 Smart Contract Audit
- [ ] Slither -- zero high/medium findings
- [ ] Aderyn -- review all findings
- [ ] Engage external audit firm (Trail of Bits / OpenZeppelin / other)
- [ ] Address all audit findings
- [ ] Re-audit after fixes
- [ ] Formal verification on critical swap math (Certora/Halmos)

### 6.2 Frontend Security
- [ ] CSP headers configured
- [ ] Transaction simulation enabled (Tenderly)
- [ ] Phishing protection: verify contract addresses in UI
- [ ] Token import warning for unverified tokens
- [ ] Domain-scoped wallet connections

### 6.3 Backend Security
- [ ] Rate limiting verified under load
- [ ] zod validation on 100% of endpoints
- [ ] CORS tested -- rejects unknown origins
- [ ] Secrets in env vars, not in code
- [ ] Dependency audit (`npm audit`) passing

### 6.4 Operational Security
- [ ] Multisig wallet set up (Safe) -- 2-of-3
- [ ] TimelockController deployed (48h delay)
- [ ] Admin functions tested through multisig + timelock
- [ ] Incident response runbook written
- [ ] Bug bounty program drafted (Immunefi)

---

## Phase 7: Mainnet Launch

### 7.1 Pre-Launch
- [ ] Final gas optimization pass
- [ ] All contract tests passing
- [ ] All frontend tests passing
- [ ] All backend tests passing
- [ ] External audit report received and addressed
- [ ] Documentation site live (or README docs)
- [ ] Token list curated for launch

### 7.2 Deploy
- [ ] Deploy contracts to mainnet via multisig
- [ ] Verify all contracts on Etherscan
- [ ] Record mainnet addresses to `deployments/mainnet.json`
- [ ] Update frontend env vars to mainnet
- [ ] Deploy backend to production
- [ ] Deploy frontend to production (Vercel)
- [ ] Deploy subgraph to mainnet (if using)
- [ ] Seed initial liquidity pools

### 7.3 Monitoring
- [ ] Tenderly alerts configured (large swaps, unusual patterns)
- [ ] Sentry configured for frontend + backend
- [ ] Grafana dashboards for API latency, indexer lag, DB metrics
- [ ] Forta bots deployed for on-chain threat detection
- [ ] UptimeRobot pinging API + frontend
- [ ] PagerDuty / on-call rotation set up

### 7.4 Post-Launch
- [ ] Monitor first 24h of trading
- [ ] Verify indexer is keeping up with blocks
- [ ] Verify analytics data is accurate
- [ ] Activate bug bounty program on Immunefi
- [ ] Announce launch

---

## Phase 8: Extended Features

### 8.1 Governance Token + Staking
- [ ] Deploy `KudosToken` (KUDOS) contract
- [ ] Deploy `StakingRewards` contract
- [ ] Deploy `FeeCollector` contract
- [ ] Frontend: Stake page functional
- [ ] Frontend: Governance page (proposals, voting)
- [ ] Backend: Staking event indexing
- [ ] Token distribution according to allocation plan
- [ ] Tests for all staking/governance contracts

### 8.2 Limit Orders
- [ ] Off-chain order book design
- [ ] Keeper bot for on-chain settlement
- [ ] Frontend: limit order UI on swap page
- [ ] Backend: order storage + matching engine
- [ ] Tests for order lifecycle

### 8.3 Multi-Hop Routing
- [ ] Pathfinding algorithm (Dijkstra / BFS on pool graph)
- [ ] Backend: route calculation endpoint
- [ ] Frontend: route visualization
- [ ] Gas-aware route optimization
- [ ] Tests for multi-hop edge cases

### 8.4 Cross-Chain (Phase 3)
- [ ] Bridge integration (LayerZero / Wormhole)
- [ ] Multi-chain contract deployments (Base, Arbitrum, Polygon)
- [ ] Frontend: chain selector + bridge UI
- [ ] Backend: multi-chain indexer
- [ ] Cross-chain swap flow tested end-to-end

### 8.5 Concentrated Liquidity (Phase 4)
- [ ] v3-style tick-based AMM contracts
- [ ] NFT position manager for LP positions
- [ ] Frontend: range selection UI for LPs
- [ ] Backend: tick-level analytics
- [ ] Migration path from v1 pools

---

## Open Decisions

- [ ] Decide: Target chain for initial launch (Ethereum L1 vs Base vs Arbitrum)
- [ ] Decide: Fee model (fixed 0.3% or configurable per pool)
- [ ] Decide: Governance token launch strategy (airdrop, liquidity mining, fair launch)
- [ ] Decide: Audit firm selection and budget
- [ ] Decide: Subgraph vs custom indexer
- [ ] Decide: Multi-chain from day one vs single-chain first
