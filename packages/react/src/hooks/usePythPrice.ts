import { useState, useEffect, useCallback, useRef } from 'react';
import { ethers } from 'ethers';
import {
  MAINNET_ADDRESSES,
  PYTH_ABI,
  RPC_URL_MAINNET,
  DEFAULT_REFRESH_INTERVAL,
} from '../constants';

export interface UsePythPriceResult {
  /** Price as a human-readable number string (adjusted for exponent) */
  price: string | null;
  /** Confidence interval as a human-readable number string */
  confidence: string | null;
  /** Unix timestamp of the price publish time */
  publishTime: number | null;
  /** Whether data is currently loading */
  loading: boolean;
  /** Error message if something went wrong */
  error: string | null;
}

/**
 * React hook for reading Pyth Network oracle prices on Conflux eSpace.
 *
 * @param feedId - The Pyth price feed ID (bytes32 hex string)
 * @param rpcUrl - RPC endpoint (defaults to Conflux eSpace mainnet)
 * @returns Price data from the oracle
 *
 * @example
 * ```tsx
 * import { usePythPrice, PYTH_FEED_IDS } from '@confluxkit/react';
 *
 * function CfxPrice() {
 *   const { price, confidence, loading } = usePythPrice(PYTH_FEED_IDS.CFX_USD);
 *   if (loading) return <span>Loading...</span>;
 *   return <span>CFX: ${price} (+-{confidence})</span>;
 * }
 * ```
 */
export function usePythPrice(
  feedId: string,
  rpcUrl: string = RPC_URL_MAINNET,
): UsePythPriceResult {
  const [price, setPrice] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<string | null>(null);
  const [publishTime, setPublishTime] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchData = useCallback(async () => {
    if (!feedId) {
      setError('Feed ID is required');
      setLoading(false);
      return;
    }

    try {
      const provider = new ethers.JsonRpcProvider(rpcUrl);
      const pythContract = new ethers.Contract(MAINNET_ADDRESSES.pyth, PYTH_ABI, provider);

      const result = await pythContract.getPriceUnsafe(feedId);

      // Pyth returns: { price: int64, conf: uint64, expo: int32, publishTime: uint256 }
      const rawPrice = BigInt(result.price);
      const rawConf = BigInt(result.conf);
      const expo = Number(result.expo);
      const pubTime = Number(result.publishTime);

      // Convert price using exponent: realPrice = rawPrice * 10^expo
      // expo is typically negative (e.g. -8), so we format accordingly
      const absExpo = Math.abs(expo);
      if (expo < 0) {
        setPrice(ethers.formatUnits(rawPrice < 0n ? -rawPrice : rawPrice, absExpo));
        setConfidence(ethers.formatUnits(rawConf, absExpo));
      } else {
        // Positive exponent (rare): multiply
        const multiplier = 10n ** BigInt(expo);
        setPrice((rawPrice * multiplier).toString());
        setConfidence((rawConf * multiplier).toString());
      }

      // Preserve sign for negative prices
      if (rawPrice < 0n && price !== null) {
        setPrice('-' + price);
      }

      setPublishTime(pubTime);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch Pyth price');
    } finally {
      setLoading(false);
    }
  }, [feedId, rpcUrl]);

  useEffect(() => {
    fetchData();

    intervalRef.current = setInterval(fetchData, DEFAULT_REFRESH_INTERVAL);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchData]);

  return { price, confidence, publishTime, loading, error };
}
