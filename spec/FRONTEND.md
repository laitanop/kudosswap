# Frontend Specification

## Tech Stack
- Next.js 14 (App Router) + TypeScript
- Tailwind CSS + shadcn/ui components
- wagmi v2 + viem for wallet/chain interaction
- RainbowKit for wallet connection UI
- Zustand for client state
- TanStack Query for server/chain data caching
- Recharts for analytics charts
- Framer Motion for animations

---

## Page Specifications

### 1. Swap Page (`/swap`)

**Primary user flow -- must be fast and frictionless.**

Components:
- Token input (from) with balance display + MAX button
- Token output (to) with estimated amount
- Swap direction toggle button
- Token selector modal with search, favorites, import-by-address
- Price display (rate between tokens)
- Price impact indicator (green/yellow/red)
- Slippage settings (0.1%, 0.5%, 1%, custom)
- Transaction deadline setting
- Route visualization (multi-hop path)
- Swap button with states: Connect Wallet → Approve → Swap → Pending → Complete
- Recent transactions drawer

Interactions:
- Debounced quote fetching on input change (300ms)
- Optimistic UI on transaction submission
- Toast notification on tx confirmation
- Auto-refresh quotes every 15 seconds

### 2. Pools Page (`/pools`)

Components:
- Pool list with search and sort (TVL, volume, APR)
- Filter by: All / My Positions / Top Gainers
- Pool card: token pair icons, TVL, 24h volume, 7d fees, APR
- "Create Pool" button
- "Add Liquidity" shortcut per pool

### 3. Pool Detail (`/pool/[address]`)

Components:
- Pool stats: TVL, 24h volume, 24h fees, APR
- TVL and volume charts (24h / 7d / 30d / All)
- Your position: LP tokens held, share %, token amounts, fees earned
- Add / Remove liquidity panel
- Recent swaps table
- Pool contract link to block explorer

### 4. Stake Page (`/stake`)

Components:
- Available staking pools with APR
- Stake / Unstake panel
- Earned rewards display + Claim button
- Staking stats: total staked, your share, time staked

### 5. Analytics Page (`/analytics`)

Components:
- Protocol overview: total TVL, 24h volume, 24h fees
- TVL and volume charts over time
- Top pools table (sortable)
- Top tokens table (price, volume, TVL)
- Recent large swaps feed

### 6. Portfolio Page (`/portfolio`)

Components:
- Connected wallet summary: total value, PnL
- LP positions with individual performance
- Swap history table with links to explorer
- Claimable rewards summary

---

## Shared Components

| Component          | Description                                       |
|--------------------|---------------------------------------------------|
| `Header`           | Logo, nav links, network selector, wallet button  |
| `WalletButton`     | Connect / disconnect, show address + balance       |
| `TokenSelector`    | Modal with search, common bases, token import      |
| `TransactionModal` | Pending → Submitted → Confirmed states             |
| `NetworkBanner`    | Warning when on wrong chain, one-click switch      |
| `Toast`            | Transaction status notifications                   |
| `Skeleton`         | Loading placeholders for all data-dependent UI     |

---

## State Management

### Zustand Stores
- `useSwapStore` -- input/output tokens, amounts, slippage
- `useTokenStore` -- token list, custom imported tokens, favorites
- `useSettingsStore` -- slippage, deadline, dark mode, locale

### TanStack Query Keys
- `['pools']` -- all pools list
- `['pool', address]` -- single pool data
- `['token', 'price', address]` -- token price
- `['user', 'positions', address]` -- user LP positions
- `['swap', 'quote', params]` -- swap quote

---

## Responsive Breakpoints

| Breakpoint | Target           |
|------------|------------------|
| < 640px    | Mobile (phone)   |
| 640-1024px | Tablet           |
| > 1024px   | Desktop          |

Swap page must be fully functional on mobile.

---

## Accessibility

- Keyboard navigable swap form
- Screen reader labels on all interactive elements
- Color contrast AA compliant
- Reduced motion support for animations
- Focus management on modal open/close
