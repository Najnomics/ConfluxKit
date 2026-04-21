/**
 * Conflux eSpace Constants
 *
 * Chain IDs, RPC URLs, built-in contract addresses, and protocol addresses
 * for mainnet and testnet.
 */

// ---------------------------------------------------------------------------
// Chain IDs
// ---------------------------------------------------------------------------

export const CHAIN_ID_MAINNET = 1030;
export const CHAIN_ID_TESTNET = 71;

// ---------------------------------------------------------------------------
// RPC URLs
// ---------------------------------------------------------------------------

export const RPC_URL_MAINNET = 'https://evm.confluxrpc.com';
export const RPC_URL_TESTNET = 'https://evmtestnet.confluxrpc.com';

// ---------------------------------------------------------------------------
// Built-in Contracts (Conflux Internal Contracts on eSpace)
// ---------------------------------------------------------------------------

/** SponsorWhitelistControl — manages gas and collateral sponsorship */
export const SPONSOR_WHITELIST_CONTROL = '0x0888000000000000000000000000000000000001';

/** Staking — built-in staking for CFX */
export const STAKING_CONTRACT = '0x0888000000000000000000000000000000000002';

// ---------------------------------------------------------------------------
// Protocol Addresses — Mainnet
// ---------------------------------------------------------------------------

const MAINNET_ADDRESSES = {
  /** dForce Unitus Unitroller (comptroller proxy) */
  dForceUnitroller: '0x8672274e3Ff7F5831fB4F40aa1e89150Bc621B5e',
  /** SHUI Finance staking contract */
  shuiStaking: '0x95A8d8e1739E6C4B41240b26f6a2A70a8a51f914',
  /** SFX Token */
  sfxToken: '0x7d99154bC2cDBA7fE6E0C547e48E75B12A3eF969',
  /** WallFreeX Router */
  wallFreeXRouter: '0x62b0873055Bf4C9bbb7d5C0cE412e1F3B845f8dE',
  /** AxCNH — Anchored CNH stablecoin */
  axCNH: '0x8965549e8b4C3fE14B3B67C604FEe78Fa1B80E62',
  /** USDT0 — Stargate bridged USDT */
  usdt0: '0xfe97E85d13ABD9c1c33384E796F10B73905637cE',
  /** Pyth Network contract */
  pyth: '0xe9d69CdD6Fe41e7B621B4A688C5D1a68cB5c8ADc',
} as const;

// ---------------------------------------------------------------------------
// Protocol Addresses — Testnet
// ---------------------------------------------------------------------------

const TESTNET_ADDRESSES = {
  dForceUnitroller: '0x3696929C1433e60B685Fe4b615bC82a27e844e8e',
  shuiStaking: '0x0000000000000000000000000000000000000000', // not deployed on testnet
  sfxToken: '0x0000000000000000000000000000000000000000',
  wallFreeXRouter: '0x0000000000000000000000000000000000000000',
  axCNH: '0x0000000000000000000000000000000000000000',
  usdt0: '0x0000000000000000000000000000000000000000',
  pyth: '0xDd24F84d36BF92C65F92307595335bdFab5Bbd21',
} as const;

// ---------------------------------------------------------------------------
// Pyth Price Feed IDs
// ---------------------------------------------------------------------------

export const PYTH_FEED_IDS = {
  /** CFX/USD */
  CFX_USD: '0x8879170230c9603342f3837cf9a8e76c61791198fb1271bb2552c9af7b33c401',
  /** USDT/USD */
  USDT_USD: '0x2b89b9dc8fdf9f34709a5b106b472f0f39bb6ca9ce04b0fd7f2e971688e2e53b',
  /** AxCNH/CNH (anchored CNH) */
  AXCNH_CNH: '0xeef52e09c878ad41f6a81803e45a8ba7b2a25b7660e3e69cbb50687e8b2525e0',
} as const;

// ---------------------------------------------------------------------------
// Protocol type for getContractAddress
// ---------------------------------------------------------------------------

export type ProtocolName = keyof typeof MAINNET_ADDRESSES;
export type NetworkName = 'mainnet' | 'testnet';

/**
 * Returns the contract address for a given protocol on the specified network.
 *
 * @param protocol - Protocol name (e.g. "dForceUnitroller", "axCNH")
 * @param network  - "mainnet" or "testnet"
 * @returns The contract address string
 *
 * @example
 * ```ts
 * const addr = getContractAddress('dForceUnitroller', 'mainnet');
 * ```
 */
export function getContractAddress(protocol: ProtocolName, network: NetworkName): string {
  const addresses = network === 'mainnet' ? MAINNET_ADDRESSES : TESTNET_ADDRESSES;
  return addresses[protocol];
}
