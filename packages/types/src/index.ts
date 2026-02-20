// Token types
export interface Token {
  address: string;
  name: string;
  symbol: string;
  decimals: number;
  logoURI?: string;
}

// Pool types
export interface Pool {
  address: string;
  token0: Token;
  token1: Token;
  reserve0: string;
  reserve1: string;
  totalSupply: string;
  fee: number;
}

// Swap types
export interface SwapQuote {
  amountIn: string;
  amountOut: string;
  priceImpact: number;
  route: string[];
  minimumAmountOut: string;
}

export interface SwapParams {
  tokenIn: string;
  tokenOut: string;
  amountIn: string;
  slippageTolerance: number;
  deadline: number;
  recipient: string;
}

// Liquidity types
export interface LiquidityPosition {
  poolAddress: string;
  lpTokenBalance: string;
  token0Amount: string;
  token1Amount: string;
  shareOfPool: number;
}

export interface AddLiquidityParams {
  tokenA: string;
  tokenB: string;
  amountADesired: string;
  amountBDesired: string;
  amountAMin: string;
  amountBMin: string;
  deadline: number;
}

export interface RemoveLiquidityParams {
  tokenA: string;
  tokenB: string;
  liquidity: string;
  amountAMin: string;
  amountBMin: string;
  deadline: number;
}

// Analytics types
export interface ProtocolOverview {
  totalTVL: string;
  volume24h: string;
  fees24h: string;
  totalPools: number;
}

export interface PoolSnapshot {
  poolAddress: string;
  timestamp: number;
  reserve0: string;
  reserve1: string;
  volumeToken0: string;
  volumeToken1: string;
  tvlUSD: string;
}

// Chain config
export interface ChainConfig {
  chainId: number;
  name: string;
  rpcUrl: string;
  explorerUrl: string;
  contracts: {
    factory: string;
    router: string;
    weth: string;
    multicall: string;
  };
}
