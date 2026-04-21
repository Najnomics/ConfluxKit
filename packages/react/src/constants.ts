/**
 * Constants for @confluxkit/react hooks
 *
 * Addresses, chain IDs, and ABI fragments used by the React hooks.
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
// Explorer URLs
// ---------------------------------------------------------------------------

export const EXPLORER_URL_MAINNET = 'https://evm.confluxscan.io';
export const EXPLORER_URL_TESTNET = 'https://evmtestnet.confluxscan.io';

// ---------------------------------------------------------------------------
// Built-in Contracts
// ---------------------------------------------------------------------------

/** SponsorWhitelistControl — manages gas and collateral sponsorship */
export const SPONSOR_WHITELIST_CONTROL = '0x0888000000000000000000000000000000000001';

// ---------------------------------------------------------------------------
// Protocol Addresses — Mainnet
// ---------------------------------------------------------------------------

export const MAINNET_ADDRESSES = {
  dForceUnitroller: '0x8672274e3Ff7F5831fB4F40aa1e89150Bc621B5e',
  shuiStaking: '0x95A8d8e1739E6C4B41240b26f6a2A70a8a51f914',
  sfxToken: '0x7d99154bC2cDBA7fE6E0C547e48E75B12A3eF969',
  axCNH: '0x8965549e8b4C3fE14B3B67C604FEe78Fa1B80E62',
  pyth: '0xe9d69CdD6Fe41e7B621B4A688C5D1a68cB5c8ADc',
} as const;

// ---------------------------------------------------------------------------
// Protocol Addresses — Testnet
// ---------------------------------------------------------------------------

export const TESTNET_ADDRESSES = {
  dForceUnitroller: '0x3696929C1433e60B685Fe4b615bC82a27e844e8e',
  shuiStaking: '0x0000000000000000000000000000000000000000',
  sfxToken: '0x0000000000000000000000000000000000000000',
  axCNH: '0x0000000000000000000000000000000000000000',
  pyth: '0xDd24F84d36BF92C65F92307595335bdFab5Bbd21',
} as const;

// ---------------------------------------------------------------------------
// Pyth Price Feed IDs
// ---------------------------------------------------------------------------

export const PYTH_FEED_IDS = {
  CFX_USD: '0x8879170230c9603342f3837cf9a8e76c61791198fb1271bb2552c9af7b33c401',
  USDT_USD: '0x2b89b9dc8fdf9f34709a5b106b472f0f39bb6ca9ce04b0fd7f2e971688e2e53b',
  AXCNH_CNH: '0xeef52e09c878ad41f6a81803e45a8ba7b2a25b7660e3e69cbb50687e8b2525e0',
} as const;

// ---------------------------------------------------------------------------
// Default refresh interval (ms)
// ---------------------------------------------------------------------------

export const DEFAULT_REFRESH_INTERVAL = 30_000;

// ---------------------------------------------------------------------------
// ABI Fragments
// ---------------------------------------------------------------------------

/** SponsorWhitelistControl ABI — read/write functions used by useGasSponsor */
export const SPONSOR_WHITELIST_CONTROL_ABI = [
  'function getSponsorForGas(address contractAddr) view returns (address)',
  'function getSponsoredBalanceForGas(address contractAddr) view returns (uint256)',
  'function getSponsorForCollateral(address contractAddr) view returns (address)',
  'function getSponsoredBalanceForCollateral(address contractAddr) view returns (uint256)',
  'function setSponsorForGas(address contractAddr, uint256 upperBound) payable',
  'function setSponsorForCollateral(address contractAddr) payable',
  'function addPrivilege(address[] memory) external',
  'function removePrivilege(address[] memory) external',
  'function isAllWhitelisted(address contractAddr) view returns (bool)',
] as const;

/** Minimal ERC-20 ABI — used by useAxCNH and other token hooks */
export const ERC20_ABI = [
  'function balanceOf(address account) view returns (uint256)',
  'function totalSupply() view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function name() view returns (string)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
] as const;

/** Pyth Network ABI — price feed reads */
export const PYTH_ABI = [
  'function getPriceUnsafe(bytes32 id) view returns (tuple(int64 price, uint64 conf, int32 expo, uint256 publishTime))',
] as const;

/** dForce iToken ABI — supply/borrow reads */
export const DFORCE_ITOKEN_ABI = [
  'function supplyRatePerBlock() view returns (uint256)',
  'function borrowRatePerBlock() view returns (uint256)',
  'function totalSupply() view returns (uint256)',
  'function totalBorrows() view returns (uint256)',
  'function getCash() view returns (uint256)',
  'function exchangeRateStored() view returns (uint256)',
  'function decimals() view returns (uint8)',
] as const;

/** dForce Unitroller (Comptroller) ABI — market listing */
export const DFORCE_UNITROLLER_ABI = [
  'function getAlliTokens() view returns (address[])',
  'function markets(address) view returns (bool isListed, uint256 collateralFactorMantissa, bool isBorrowPaused)',
] as const;

/** SHUI / SFX staking ABI — staking reads */
export const SFX_STAKING_ABI = [
  'function balanceOf(address account) view returns (uint256)',
  'function totalSupply() view returns (uint256)',
  'function rewardRate() view returns (uint256)',
  'function earned(address account) view returns (uint256)',
] as const;
