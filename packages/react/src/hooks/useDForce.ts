import { useState, useEffect, useCallback, useRef } from 'react';
import { ethers } from 'ethers';
import {
  MAINNET_ADDRESSES,
  DFORCE_ITOKEN_ABI,
  DFORCE_UNITROLLER_ABI,
  RPC_URL_MAINNET,
  DEFAULT_REFRESH_INTERVAL,
} from '../constants';

export interface UseDForceResult {
  /** Annualized supply APY as a percentage string (e.g. "3.45") */
  supplyAPY: string | null;
  /** Annualized borrow APY as a percentage string */
  borrowAPY: string | null;
  /** Utilization rate as a percentage string */
  utilization: string | null;
  /** Total supply in human-readable units */
  totalSupply: string | null;
  /** Total borrows in human-readable units */
  totalBorrows: string | null;
  /** Whether data is currently loading */
  loading: boolean;
  /** Error message if something went wrong */
  error: string | null;
}

// Conflux eSpace produces ~2 blocks/second, ~63_072_000 blocks/year
const BLOCKS_PER_YEAR = 63_072_000n;
const MANTISSA = 10n ** 18n;

/**
 * React hook for reading dForce Unitus lending market data.
 *
 * @param asset - The iToken address for the asset market to query
 * @param rpcUrl - RPC endpoint (defaults to Conflux eSpace mainnet)
 * @returns Market rate and utilization data
 */
export function useDForce(
  asset: string,
  rpcUrl: string = RPC_URL_MAINNET,
): UseDForceResult {
  const [supplyAPY, setSupplyAPY] = useState<string | null>(null);
  const [borrowAPY, setBorrowAPY] = useState<string | null>(null);
  const [utilization, setUtilization] = useState<string | null>(null);
  const [totalSupply, setTotalSupply] = useState<string | null>(null);
  const [totalBorrows, setTotalBorrows] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchData = useCallback(async () => {
    if (!asset || !ethers.isAddress(asset)) {
      setError('Invalid iToken address');
      setLoading(false);
      return;
    }

    try {
      const provider = new ethers.JsonRpcProvider(rpcUrl);
      const iToken = new ethers.Contract(asset, DFORCE_ITOKEN_ABI, provider);

      const [supplyRate, borrowRate, supply, borrows, cash, tokenDecimals] = await Promise.all([
        iToken.supplyRatePerBlock() as Promise<bigint>,
        iToken.borrowRatePerBlock() as Promise<bigint>,
        iToken.totalSupply() as Promise<bigint>,
        iToken.totalBorrows() as Promise<bigint>,
        iToken.getCash() as Promise<bigint>,
        iToken.decimals() as Promise<bigint>,
      ]);

      const dec = Number(tokenDecimals);

      // APY = ((1 + ratePerBlock / 1e18) ^ blocksPerYear - 1) * 100
      // Simplified: APY ~ (ratePerBlock * blocksPerYear / 1e18) * 100
      const supplyAPYBps = (supplyRate * BLOCKS_PER_YEAR * 100n) / MANTISSA;
      const borrowAPYBps = (borrowRate * BLOCKS_PER_YEAR * 100n) / MANTISSA;

      setSupplyAPY(ethers.formatUnits(supplyAPYBps, 0));
      setBorrowAPY(ethers.formatUnits(borrowAPYBps, 0));
      setTotalSupply(ethers.formatUnits(supply, dec));
      setTotalBorrows(ethers.formatUnits(borrows, dec));

      // Utilization = totalBorrows / (totalBorrows + cash) * 100
      const totalLiquidity = borrows + cash;
      if (totalLiquidity > 0n) {
        const util = (borrows * 10000n) / totalLiquidity;
        setUtilization((Number(util) / 100).toFixed(2));
      } else {
        setUtilization('0.00');
      }

      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch dForce data');
    } finally {
      setLoading(false);
    }
  }, [asset, rpcUrl]);

  useEffect(() => {
    fetchData();

    intervalRef.current = setInterval(fetchData, DEFAULT_REFRESH_INTERVAL);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchData]);

  return { supplyAPY, borrowAPY, utilization, totalSupply, totalBorrows, loading, error };
}
