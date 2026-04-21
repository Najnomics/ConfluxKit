/**
 * Conflux-specific pattern explanations.
 *
 * Each pattern includes a description, key concepts, and where applicable a
 * Solidity code example that developers can drop into their projects.
 */

export interface PatternInfo {
  /** Short title. */
  title: string;
  /** Multi-paragraph explanation. */
  explanation: string;
  /** Optional Solidity / JS code example. */
  codeExample?: string;
}

export const PATTERNS: Record<string, PatternInfo> = {
  // ── Gas Sponsorship ──────────────────────────────────────────────────────
  gas_sponsorship: {
    title: "Gas Sponsorship via SponsorWhitelistControl",
    explanation: `Conflux has a native gas-sponsorship mechanism that lets a sponsor pay
transaction fees on behalf of users interacting with a specific contract.
This is implemented through the built-in SponsorWhitelistControl contract
at 0x0888000000000000000000000000000000000001.

How it works:
1. A sponsor calls \`setSponsorForGas(contractAddr, upperBound)\` with CFX
   attached.  The upperBound sets the maximum gas cost per transaction that
   the sponsor is willing to cover.
2. Optionally, the sponsor also calls \`setSponsorForCollateral(contractAddr)\`
   to cover storage-collateral costs.
3. The contract owner calls \`addPrivilege([address])\` to whitelist specific
   user addresses.  Passing the zero-address (0x0) whitelists ALL users.
4. When a whitelisted user sends a transaction to the sponsored contract,
   the network automatically deducts the gas fee from the sponsor's balance
   instead of the user's balance.

Key considerations:
- The sponsor balance is held by the built-in contract, not the sponsor's
  own account.
- \`upperBound\` must be >= 1000 * the current gas price to be accepted.
- Sponsorship is per-contract: one sponsor per contract for gas and one for
  collateral (they can be different addresses).
- Use \`isAllWhitelisted(contractAddr)\` to check if the zero-address
  wildcard is active.`,
    codeExample: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface ISponsorWhitelistControl {
    function setSponsorForGas(address contractAddr, uint upperBound) external payable;
    function setSponsorForCollateral(address contractAddr) external payable;
    function addPrivilege(address[] calldata addresses) external;
    function removePrivilege(address[] calldata addresses) external;
}

contract GaslessGreeter {
    ISponsorWhitelistControl constant SPONSOR =
        ISponsorWhitelistControl(0x0888000000000000000000000000000000000001);

    string public greeting;

    constructor() {
        // Whitelist all users (zero-address = wildcard)
        address[] memory addrs = new address[](1);
        addrs[0] = address(0);
        SPONSOR.addPrivilege(addrs);
    }

    function setGreeting(string calldata _greeting) external {
        greeting = _greeting;
    }
}

// After deploying, call from an EOA:
//   sponsor.setSponsorForGas{value: 10 ether}(greeterAddress, 10_000_000_000_000);
//   sponsor.setSponsorForCollateral{value: 5 ether}(greeterAddress);`,
  },

  // ── Tree-Graph Consensus ─────────────────────────────────────────────────
  tree_graph: {
    title: "Tree-Graph Consensus",
    explanation: `Conflux uses a unique Tree-Graph consensus algorithm that processes
blocks as a directed acyclic graph (DAG) rather than a single chain.

Key concepts:
- **Pivot chain**: A main chain selected through the GHAST (Greedy Heaviest
  Adaptive Sub-Tree) algorithm.  The pivot chain determines the total order
  of all blocks.
- **Referencing**: Each block has one parent edge (forming the tree) and
  zero or more reference edges (forming the graph).  Reference edges allow
  a block to acknowledge blocks on other forks.
- **Epoch**: A group of blocks associated with a single pivot block.  All
  blocks referenced by (or ancestral to) a pivot block but not in any
  previous epoch are included in that epoch.
- **Total ordering**: Within an epoch, blocks are sorted topologically.
  Transactions within a block keep their original order.

Why it matters for developers:
- Block confirmation is fast (~0.5s block time, ~5s for reasonable finality).
- Unlike simple longest-chain rules, honest blocks are almost never orphaned,
  so throughput scales with the network.
- Event ordering follows the epoch / topological sort, not raw timestamp.
  When processing events off-chain, use epoch numbers rather than block
  timestamps for reliable ordering.`,
  },

  // ── Dual Space ───────────────────────────────────────────────────────────
  dual_space: {
    title: "Core Space vs eSpace (Dual-Space Architecture)",
    explanation: `Conflux maintains two execution environments on the same underlying ledger:

1. **Core Space** (native Conflux)
   - Uses base-32 addresses (e.g. cfx:aarc...).
   - Has built-in contracts for sponsorship, staking, and governance.
   - Supports the storage-collateral model (users lock CFX proportional to
     the storage they occupy).
   - RPC endpoint: https://main.confluxrpc.com (mainnet).

2. **eSpace** (EVM-compatible)
   - Uses hex addresses (0x...) identical to Ethereum.
   - Fully EVM-compatible: deploy unmodified Solidity contracts, use
     Hardhat / Foundry / MetaMask as-is.
   - No storage-collateral for eSpace contracts, but gas sponsorship IS
     available through the mapped built-in contracts.
   - RPC endpoint: https://evm.confluxrpc.com (mainnet).
   - Chain ID: 1030 (mainnet), 71 (testnet).

Both spaces share the same CFX token and finality guarantees.  Assets can
move between spaces through the cross-space bridge.`,
  },

  // ── Cross-Space Bridge ───────────────────────────────────────────────────
  cross_space_bridge: {
    title: "Cross-Space Bridge (Core Space <-> eSpace)",
    explanation: `The cross-space bridge is a built-in mechanism that allows CFX and
mapped tokens to move between Core Space and eSpace without any external
bridge or trust assumption.

How it works:
- The bridge is implemented as a built-in contract in Core Space at
  0x0888000000000000000000000000000000000006 (CrossSpaceCall).
- To send CFX from Core Space to eSpace: call
  \`CrossSpaceCall.transferEVM(bytes20 to)\` with CFX attached.
- To send CFX from eSpace to Core Space: call
  \`ConfluxContext.transferToCoreSpace(bytes20 to)\` from eSpace (mapped
  built-in at 0x0888000000000000000000000000000000000006).
- Transfers are atomic within the same epoch - no waiting period.

For developers building on eSpace only:
- You generally do not need to interact with the bridge directly.
- If you need to accept CFX from Core Space users, have them use the
  bridge to eSpace first, then interact with your eSpace contract normally.
- The bridge carries no extra fee beyond normal gas costs.`,
  },

  // ── CVM Calls ────────────────────────────────────────────────────────────
  cvm_calls: {
    title: "Core Virtual Machine (CVM) Specifics",
    explanation: `The Conflux Core Virtual Machine (CVM) is similar to the EVM but has
several differences that matter when writing Core Space contracts:

1. **Storage collateral**: Writing to storage requires locking CFX
   proportional to the bytes stored (currently ~1/16 CFX per KB).  This
   is REFUNDED when the storage is released.  eSpace contracts are exempt.

2. **Sponsor mechanism**: Built-in to the VM - see the gas_sponsorship
   pattern for details.

3. **Address format**: Core Space uses CIP-37 base-32 addresses
   (cfx:...).  Internal references in contracts still use 20-byte
   addresses, but the encoding differs from hex.

4. **Built-in contracts**: Deployed at 0x0888000000000000000000000000000000000001
   through 0x0888000000000000000000000000000000000008, covering
   admin control, sponsorship, staking, governance, cross-space calls,
   and more.

5. **Epoch numbers vs block numbers**: The CVM uses epoch numbers for
   finality semantics.  \`block.number\` in Solidity returns the epoch
   number, not a sequential block count.

For most developers targeting eSpace, these CVM details are transparent -
your Solidity code runs on the standard EVM with no modifications needed.`,
  },

  // ── eSpace Built-in Contracts ────────────────────────────────────────────
  espace_builtin_contracts: {
    title: "eSpace Built-in Contracts",
    explanation: `Conflux eSpace exposes several built-in contracts at pre-determined
addresses.  These are mapped from Core Space built-ins and provide the
same functionality in an EVM-compatible interface.

Key built-in contracts on eSpace:

| Address                                    | Name                       | Purpose                                    |
|--------------------------------------------|----------------------------|--------------------------------------------|
| 0x0888000000000000000000000000000000000001 | SponsorWhitelistControl    | Gas & collateral sponsorship management    |
| 0x0888000000000000000000000000000000000002 | Staking                    | CFX staking for PoS voting power           |
| 0x0888000000000000000000000000000000000005 | ConfluxContext             | Access epoch number, PoS height, finalized |
| 0x0888000000000000000000000000000000000006 | CrossSpaceCall             | Bridge calls to/from Core Space            |

Usage tips:
- You can call these from Solidity by casting the address to the
  appropriate interface.
- Gas sponsorship is the most commonly used built-in for dApp developers -
  it enables gasless transactions for your users.
- The Staking contract lets users stake CFX and earn PoS rewards.
  The staking APY is determined by the protocol, not the contract.`,
  },
};

/**
 * Retrieve a pattern explanation by key.
 * Returns undefined for unknown patterns.
 */
export function getPattern(key: string): PatternInfo | undefined {
  return PATTERNS[key];
}

/** List all available pattern keys. */
export function listPatterns(): string[] {
  return Object.keys(PATTERNS);
}
