/**
 * ABI Registry for Conflux eSpace contracts.
 *
 * Contains verified ABIs for built-in contracts, well-known DeFi protocols,
 * and the standard ERC-20 interface.
 */

// ──────────────────────────────────────────────────────────────────────────────
// Built-in: SponsorWhitelistControl
// ──────────────────────────────────────────────────────────────────────────────

export const SponsorWhitelistControlABI = [
  {
    inputs: [
      { name: "contractAddr", type: "address" },
      { name: "upperBound", type: "uint256" },
    ],
    name: "setSponsorForGas",
    outputs: [],
    stateMutability: "payable",
    type: "function",
  },
  {
    inputs: [{ name: "contractAddr", type: "address" }],
    name: "setSponsorForCollateral",
    outputs: [],
    stateMutability: "payable",
    type: "function",
  },
  {
    inputs: [{ name: "contractAddr", type: "address" }],
    name: "getSponsorForGas",
    outputs: [{ name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "contractAddr", type: "address" }],
    name: "getSponsoredBalanceForGas",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "contractAddr", type: "address" }],
    name: "getSponsorForCollateral",
    outputs: [{ name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "contractAddr", type: "address" }],
    name: "getSponsoredBalanceForCollateral",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "contractAddr", type: "address" }],
    name: "isAllWhitelisted",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "addresses", type: "address[]" }],
    name: "addPrivilege",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ name: "addresses", type: "address[]" }],
    name: "removePrivilege",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
] as const;

// ──────────────────────────────────────────────────────────────────────────────
// Built-in: Staking
// ──────────────────────────────────────────────────────────────────────────────

export const StakingABI = [
  {
    inputs: [{ name: "amount", type: "uint256" }],
    name: "deposit",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ name: "amount", type: "uint256" }],
    name: "withdraw",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ name: "user", type: "address" }],
    name: "getStakingBalance",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { name: "user", type: "address" },
      { name: "blockNumber", type: "uint256" },
    ],
    name: "getVotePower",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

// ──────────────────────────────────────────────────────────────────────────────
// Standard: ERC-20
// ──────────────────────────────────────────────────────────────────────────────

export const ERC20ABI = [
  {
    inputs: [],
    name: "name",
    outputs: [{ name: "", type: "string" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "symbol",
    outputs: [{ name: "", type: "string" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "decimals",
    outputs: [{ name: "", type: "uint8" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalSupply",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "account", type: "address" }],
    name: "balanceOf",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { name: "to", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    name: "transfer",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
    ],
    name: "allowance",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    name: "approve",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "from", type: "address" },
      { name: "to", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    name: "transferFrom",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "from", type: "address" },
      { indexed: true, name: "to", type: "address" },
      { indexed: false, name: "value", type: "uint256" },
    ],
    name: "Transfer",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "owner", type: "address" },
      { indexed: true, name: "spender", type: "address" },
      { indexed: false, name: "value", type: "uint256" },
    ],
    name: "Approval",
    type: "event",
  },
] as const;

// ──────────────────────────────────────────────────────────────────────────────
// dForce Unitus Comptroller (subset)
// ──────────────────────────────────────────────────────────────────────────────

export const dForceUnitusABI = [
  {
    inputs: [{ name: "iToken", type: "address" }],
    name: "enterMarkets",
    outputs: [{ name: "", type: "bool[]" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ name: "iToken", type: "address" }],
    name: "exitMarket",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ name: "account", type: "address" }],
    name: "getAccountLiquidity",
    outputs: [
      { name: "liquidity", type: "uint256" },
      { name: "shortfall", type: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "getAlliTokens",
    outputs: [{ name: "", type: "address[]" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "account", type: "address" }],
    name: "getAssetsIn",
    outputs: [{ name: "", type: "address[]" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { name: "iToken", type: "address" },
      { name: "account", type: "address" },
    ],
    name: "hasiToken",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

// ──────────────────────────────────────────────────────────────────────────────
// SHUI Finance Staking (subset)
// ──────────────────────────────────────────────────────────────────────────────

export const SHUIFinanceStakingABI = [
  {
    inputs: [{ name: "amount", type: "uint256" }],
    name: "stake",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ name: "amount", type: "uint256" }],
    name: "unstake",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "claimRewards",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ name: "account", type: "address" }],
    name: "stakedBalance",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "account", type: "address" }],
    name: "earned",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "rewardRate",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalStaked",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

// ──────────────────────────────────────────────────────────────────────────────
// ABI Lookup Map
// ──────────────────────────────────────────────────────────────────────────────

export type AbiName =
  | "SponsorWhitelistControl"
  | "Staking"
  | "ERC20"
  | "dForceUnitus"
  | "SHUIFinanceStaking";

const ABI_MAP: Record<AbiName, readonly Record<string, unknown>[]> = {
  SponsorWhitelistControl: SponsorWhitelistControlABI,
  Staking: StakingABI,
  ERC20: ERC20ABI,
  dForceUnitus: dForceUnitusABI,
  SHUIFinanceStaking: SHUIFinanceStakingABI,
};

/**
 * Look up an ABI by contract name.
 * Returns `undefined` when the name is not in the registry.
 */
export function getAbiByName(
  name: string
): readonly Record<string, unknown>[] | undefined {
  return ABI_MAP[name as AbiName];
}

/** List every registered ABI name. */
export function listAbiNames(): AbiName[] {
  return Object.keys(ABI_MAP) as AbiName[];
}
