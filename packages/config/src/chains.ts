import type { ChainConfig } from "@kudosswap/types";

export const localhost: ChainConfig = {
  chainId: 31337,
  name: "Localhost",
  rpcUrl: "http://127.0.0.1:8545",
  explorerUrl: "",
  contracts: {
    factory: "",
    router: "",
    weth: "",
    multicall: "",
  },
};

export const sepolia: ChainConfig = {
  chainId: 11155111,
  name: "Sepolia",
  rpcUrl: process.env.SEPOLIA_RPC_URL ?? "https://rpc.sepolia.org",
  explorerUrl: "https://sepolia.etherscan.io",
  contracts: {
    factory: "",
    router: "",
    weth: "",
    multicall: "",
  },
};

export const mainnet: ChainConfig = {
  chainId: 1,
  name: "Ethereum",
  rpcUrl: process.env.MAINNET_RPC_URL ?? "",
  explorerUrl: "https://etherscan.io",
  contracts: {
    factory: "",
    router: "",
    weth: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
    multicall: "0xcA11bde05977b3631167028862bE2a173976CA11",
  },
};

export const chains: Record<number, ChainConfig> = {
  [localhost.chainId]: localhost,
  [sepolia.chainId]: sepolia,
  [mainnet.chainId]: mainnet,
};

export const DEFAULT_CHAIN_ID = sepolia.chainId;
