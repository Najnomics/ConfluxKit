/**
 * ABI for Conflux eSpace SponsorWhitelistControl built-in contract
 * Address: 0x0888000000000000000000000000000000000001
 */
export const SponsorWhitelistControlABI = [
  // ----- Write Functions -----
  {
    name: 'setSponsorForGas',
    type: 'function',
    stateMutability: 'payable',
    inputs: [
      { name: 'contractAddr', type: 'address' },
      { name: 'upperBound', type: 'uint256' },
    ],
    outputs: [],
  },
  {
    name: 'setSponsorForCollateral',
    type: 'function',
    stateMutability: 'payable',
    inputs: [{ name: 'contractAddr', type: 'address' }],
    outputs: [],
  },
  {
    name: 'addPrivilege',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'addresses', type: 'address[]' }],
    outputs: [],
  },
  {
    name: 'removePrivilege',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'addresses', type: 'address[]' }],
    outputs: [],
  },

  // ----- Read Functions -----
  {
    name: 'getSponsorForGas',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'contractAddr', type: 'address' }],
    outputs: [{ name: '', type: 'address' }],
  },
  {
    name: 'getSponsoredBalanceForGas',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'contractAddr', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'getSponsoredGasFeeUpperBound',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'contractAddr', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'getSponsorForCollateral',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'contractAddr', type: 'address' }],
    outputs: [{ name: '', type: 'address' }],
  },
  {
    name: 'getSponsoredBalanceForCollateral',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'contractAddr', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'isWhitelisted',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: 'contractAddr', type: 'address' },
      { name: 'user', type: 'address' },
    ],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    name: 'isAllWhitelisted',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'contractAddr', type: 'address' }],
    outputs: [{ name: '', type: 'bool' }],
  },
] as const;
