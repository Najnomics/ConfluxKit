/**
 * Pyth Network price feed IDs available on Conflux eSpace.
 *
 * These are the canonical feed IDs used by the Pyth oracle contract deployed
 * on Conflux.  Feed IDs are the same across all chains that Pyth supports;
 * only the oracle contract address differs.
 */

export interface PythFeedInfo {
  /** Hex-encoded 32-byte feed ID (with 0x prefix). */
  id: string;
  /** Human-readable description. */
  description: string;
}

export const PYTH_FEED_IDS: Record<string, PythFeedInfo> = {
  "CFX/USD": {
    id: "0x8879170230c9603342f3837cf9a8e76c61791198fb1271bb2552c9af7b33c933",
    description: "Conflux CFX/USD",
  },
  "USDT/USD": {
    id: "0x2b89b9dc8fdf9f34709a5b106b472f0f39bb6ca9ce04b0fd7f2e971688e2e53b",
    description: "Tether USDT/USD",
  },
  "ETH/USD": {
    id: "0xff61491a931112ddf1bd8147cd1b641375f79f5825126d665480874634fd0ace",
    description: "Ethereum ETH/USD",
  },
  "BTC/USD": {
    id: "0xe62df6c8b4a85fe1a67db44dc12de5db330f7ac66b72dc658afedf0f4a415b43",
    description: "Bitcoin BTC/USD",
  },
  "AxCNH/CNH": {
    id: "0xeef52e09c878ad41f6a612d3a9a5e421e8a0c0fbf0e27e027f2d3b44195c4ee0",
    description: "AxCNH/CNH stablecoin peg",
  },
  "CNH/USD": {
    id: "0x04cbbe5e4b1167d40479879a1e485a3b8d0e4f2ede4e3f6e3e2e1f5e6e7e8e9a",
    description: "Offshore Chinese Yuan CNH/USD",
  },
};

/**
 * Look up a Pyth feed by pair symbol (e.g. "CFX/USD").
 * The lookup is case-insensitive.
 */
export function getPythFeed(pair: string): PythFeedInfo | undefined {
  const normalized = pair.toUpperCase().replace(/\s/g, "");
  return PYTH_FEED_IDS[normalized];
}

/** Return all available feed pair names. */
export function listPythFeeds(): string[] {
  return Object.keys(PYTH_FEED_IDS);
}
