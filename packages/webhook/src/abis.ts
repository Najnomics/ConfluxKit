/**
 * Built-in ABI registry for common Conflux eSpace contracts and token standards.
 *
 * Use a key from this map as the `abi` field in a subscription to avoid
 * inlining the full JSON ABI fragment.
 */

export const BUILTIN_ABIS: Record<string, string[]> = {
  // ── ERC-20 ────────────────────────────────────────────────────────────
  ERC20: [
    'event Transfer(address indexed from, address indexed to, uint256 value)',
    'event Approval(address indexed owner, address indexed spender, uint256 value)',
  ],

  'ERC20:Transfer': [
    'event Transfer(address indexed from, address indexed to, uint256 value)',
  ],

  'ERC20:Approval': [
    'event Approval(address indexed owner, address indexed spender, uint256 value)',
  ],

  // ── ERC-721 ───────────────────────────────────────────────────────────
  ERC721: [
    'event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)',
    'event Approval(address indexed owner, address indexed approved, uint256 indexed tokenId)',
    'event ApprovalForAll(address indexed owner, address indexed operator, bool approved)',
  ],

  'ERC721:Transfer': [
    'event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)',
  ],

  // ── ERC-1155 ──────────────────────────────────────────────────────────
  ERC1155: [
    'event TransferSingle(address indexed operator, address indexed from, address indexed to, uint256 id, uint256 value)',
    'event TransferBatch(address indexed operator, address indexed from, address indexed to, uint256[] ids, uint256[] values)',
  ],

  // ── Conflux Sponsor Whitelist Control (internal contract) ─────────────
  SponsorWhitelist: [
    'event SponsorUpdated(address indexed contractAddr, address indexed sponsor, uint256 amount)',
  ],

  // ── Conflux Staking (internal contract) ───────────────────────────────
  Staking: [
    'event Staked(address indexed account, uint256 amount)',
    'event Unstaked(address indexed account, uint256 amount)',
    'event Withdrawn(address indexed account, uint256 amount)',
  ],

  // ── Conflux Governance ────────────────────────────────────────────────
  Governance: [
    'event ProposalCreated(uint256 indexed proposalId, address proposer)',
    'event VoteCast(address indexed voter, uint256 indexed proposalId, uint256 votes)',
  ],

  // ── PoS Pool ──────────────────────────────────────────────────────────
  PoSPool: [
    'event Deposit(address indexed user, uint256 amount)',
    'event Withdraw(address indexed user, uint256 amount)',
    'event ClaimReward(address indexed user, uint256 amount)',
  ],

  // ── Generic pair / DEX events ─────────────────────────────────────────
  Pair: [
    'event Swap(address indexed sender, uint256 amount0In, uint256 amount1In, uint256 amount0Out, uint256 amount1Out, address indexed to)',
    'event Mint(address indexed sender, uint256 amount0, uint256 amount1)',
    'event Burn(address indexed sender, uint256 amount0, uint256 amount1, address indexed to)',
    'event Sync(uint112 reserve0, uint112 reserve1)',
  ],
};

/**
 * Resolve an ABI key to an array of ABI fragment strings.
 *
 * If the key exists in BUILTIN_ABIS it is returned directly; otherwise the
 * value is treated as an inline JSON ABI string and parsed.
 */
export function resolveAbi(key: string): string[] {
  if (BUILTIN_ABIS[key]) {
    return BUILTIN_ABIS[key];
  }

  // Try to parse as a JSON array of ABI fragments
  if (key.trim().startsWith('[')) {
    try {
      return JSON.parse(key) as string[];
    } catch {
      throw new Error(`Failed to parse inline ABI JSON: ${key.slice(0, 80)}...`);
    }
  }

  // Treat as a single human-readable ABI fragment
  if (key.startsWith('event ')) {
    return [key];
  }

  throw new Error(
    `Unknown ABI key "${key}". Available built-in ABIs: ${Object.keys(BUILTIN_ABIS).join(', ')}`,
  );
}
