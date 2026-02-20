# Smart Contracts Specification

## Contract Inheritance & Relationships

```
KudosERC20 (LP token)
    ↑ inherited by
KudosPair (pool logic + reserves)
    ↑ created by
KudosFactory (pair registry + deployer)
    ↑ called by
KudosRouter (user-facing swap/liquidity entry point)
```

## 1. KudosFactory

**Purpose:** Deploys new pair contracts and maintains a registry of all pools.

### State
- `mapping(address => mapping(address => address)) getPair` -- token pair → pool address
- `address[] allPairs` -- list of all deployed pairs
- `address feeTo` -- protocol fee recipient
- `address feeToSetter` -- admin who can change feeTo

### Functions
| Function                        | Access    | Description                        |
|---------------------------------|-----------|------------------------------------|
| `createPair(tokenA, tokenB)`    | Public    | Deploy new pair, revert if exists  |
| `setFeeTo(address)`             | Admin     | Set protocol fee recipient         |
| `setFeeToSetter(address)`       | Admin     | Transfer admin role                |
| `allPairsLength()`              | View      | Total number of pairs              |

### Events
- `PairCreated(token0, token1, pair, pairIndex)`

---

## 2. KudosPair

**Purpose:** Holds reserves for a token pair, executes constant-product swaps, mints/burns LP tokens.

### State
- `address token0, token1` -- sorted token addresses
- `uint112 reserve0, reserve1` -- current reserves
- `uint32 blockTimestampLast` -- last update block
- `uint price0CumulativeLast, price1CumulativeLast` -- TWAP accumulators
- `uint kLast` -- reserve product after last liquidity event

### Functions
| Function                          | Access    | Description                          |
|-----------------------------------|-----------|--------------------------------------|
| `mint(to)`                        | External  | Mint LP tokens after deposit         |
| `burn(to)`                        | External  | Burn LP tokens, withdraw both tokens |
| `swap(amount0Out, amount1Out, to)`| External  | Execute swap with k invariant check  |
| `skim(to)`                        | External  | Force reserves to match balances     |
| `sync()`                          | External  | Force balances to match reserves     |
| `getReserves()`                   | View      | Current reserves + timestamp         |

### Key Invariants
- After every swap: `reserve0_new * reserve1_new >= reserve0_old * reserve1_old`
- LP token supply tracks proportional share of reserves
- 0.3% fee deducted from input amount before swap calculation

---

## 3. KudosRouter

**Purpose:** User-facing contract that handles multi-step operations safely.

### Functions
| Function                                      | Description                              |
|-----------------------------------------------|------------------------------------------|
| `swapExactTokensForTokens(...)`               | Swap exact input for minimum output      |
| `swapTokensForExactTokens(...)`               | Swap up-to-max input for exact output    |
| `swapExactETHForTokens(...)`                  | Swap ETH → token                         |
| `swapTokensForExactETH(...)`                  | Swap token → exact ETH                   |
| `addLiquidity(tokenA, tokenB, ...)`           | Deposit both tokens to pool              |
| `addLiquidityETH(token, ...)`                 | Deposit token + ETH to pool              |
| `removeLiquidity(tokenA, tokenB, ...)`        | Withdraw both tokens from pool           |
| `removeLiquidityETH(token, ...)`              | Withdraw token + ETH from pool           |
| `removeLiquidityWithPermit(...)`              | Remove using EIP-2612 permit             |
| `getAmountsOut(amountIn, path)`               | Quote output for a given input + path    |
| `getAmountsIn(amountOut, path)`               | Quote input needed for a given output    |

### Safety Features
- Deadline parameter on all state-changing functions
- Minimum output amounts to protect against slippage
- Automatic WETH wrapping/unwrapping for ETH pairs

---

## 4. KudosToken (KUDOS)

**Purpose:** Governance and utility token.

- ERC-20 with vote delegation (ERC20Votes)
- Fixed max supply: 100,000,000 KUDOS
- Minting locked after initial distribution
- Permit support (ERC-2612) for gasless approvals

### Distribution
| Allocation         | Percentage | Vesting             |
|--------------------|-----------|----------------------|
| Liquidity mining   | 40%       | Over 2 years         |
| Team               | 20%       | 1yr cliff + 2yr vest |
| Treasury           | 15%       | DAO controlled        |
| Community airdrop  | 10%       | At launch             |
| Early investors    | 10%       | 6mo cliff + 1yr vest  |
| Advisors           | 5%        | 1yr cliff + 1yr vest  |

---

## 5. StakingRewards

**Purpose:** Stake KUDOS or LP tokens to earn KUDOS rewards.

- Synthetix-style reward distribution (rewardPerToken accounting)
- Multiple staking pools with different reward rates
- Configurable reward duration and rate by governance

---

## 6. Testing Requirements

- 95%+ line coverage for all core contracts
- Fuzz testing for swap math, mint/burn edge cases
- Invariant testing: k never decreases, LP supply consistent
- Gas benchmarks on every PR
- Fork tests against mainnet state for integration validation
