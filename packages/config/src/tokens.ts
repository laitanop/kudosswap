import type { Token } from "@kudosswap/types";

// Sepolia test tokens (addresses to be filled after deployment)
export const sepoliaTokens: Token[] = [
  {
    address: "0xfFf9976782d46CC05630D1f6eBAb18b2324d6B14",
    name: "Wrapped Ether",
    symbol: "WETH",
    decimals: 18,
  },
  {
    address: "",
    name: "USD Coin",
    symbol: "USDC",
    decimals: 6,
  },
  {
    address: "",
    name: "Dai Stablecoin",
    symbol: "DAI",
    decimals: 18,
  },
];

// Mainnet tokens
export const mainnetTokens: Token[] = [
  {
    address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
    name: "Wrapped Ether",
    symbol: "WETH",
    decimals: 18,
  },
  {
    address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    name: "USD Coin",
    symbol: "USDC",
    decimals: 6,
  },
  {
    address: "0x6B175474E89094C44Da98b954EedeAC495271d0F",
    name: "Dai Stablecoin",
    symbol: "DAI",
    decimals: 18,
  },
  {
    address: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    name: "Tether USD",
    symbol: "USDT",
    decimals: 6,
  },
  {
    address: "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599",
    name: "Wrapped BTC",
    symbol: "WBTC",
    decimals: 8,
  },
];

export const tokensByChain: Record<number, Token[]> = {
  11155111: sepoliaTokens,
  1: mainnetTokens,
};
