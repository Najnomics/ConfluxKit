import { useState, useEffect, useCallback, useRef } from 'react';
import { ethers } from 'ethers';
import {
  MAINNET_ADDRESSES,
  SFX_STAKING_ABI,
  RPC_URL_MAINNET,
  DEFAULT_REFRESH_INTERVAL,
} from '../constants';

export interface UseSFXResult {
  /** User's staked balance in human-readable units */
  stakedBalance: string | null;
  /** Annualized APR as a percentage string */
  apr: string | null;
  /** Total staked across all users in human-readable units */
  totalStaked: string | null;
  /** Whether data is currently loading */
  loading: boolean;
  /** Error message if something went wrong */
  error: string | null;
}

/**
 * React hook for reading SFX staking data from SHUI Finance.
 *
 * @param account - Wallet address to query staked balance for (optional)
 * @param rpcUrl - RPC endpoint (defaults to Conflux eSpace mainnet)
 * @returns Staking state
 */
export function useSFX(
  account?: string,
  rpcUrl: string = RPC_URL_MAINNET,
): UseSFXResult {
  const [stakedBalance, setStakedBalance] = useState<string | null>(null);
  const [apr, setApr] = useState<string | null>(null);
  const [totalStaked, setTotalStaked] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const provider = new ethers.JsonRpcProvider(rpcUrl);
      const stakingContract = new ethers.Contract(
        MAINNET_ADDRESSES.shuiStaking,
        SFX_STAKING_ABI,
        provider,
      );

      const [total, rewardRate] = await Promise.all([
        stakingContract.totalSupply() as Promise<bigint>,
        stakingContract.rewardRate() as Promise<bigint>,
      ]);

      const totalFormatted = ethers.formatEther(total);
      setTotalStaked(totalFormatted);

      // APR = (rewardRate * secondsPerYear / totalStaked) * 100
      const SECONDS_PER_YEAR = 365n * 24n * 3600n;
      if (total > 0n) {
        const annualRewards = rewardRate * SECONDS_PER_YEAR;
        // APR as percentage with 2 decimal precision
        const aprBps = (annualRewards * 10000n) / total;
        setApr((Number(aprBps) / 100).toFixed(2));
      } else {
        setApr('0.00');
      }

      if (account && ethers.isAddress(account)) {
        const bal = (await stakingContract.balanceOf(account)) as bigint;
        setStakedBalance(ethers.formatEther(bal));
      } else {
        setStakedBalance(null);
      }

      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch SFX staking data');
    } finally {
      setLoading(false);
    }
  }, [account, rpcUrl]);

  useEffect(() => {
    fetchData();

    intervalRef.current = setInterval(fetchData, DEFAULT_REFRESH_INTERVAL);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchData]);

  return { stakedBalance, apr, totalStaked, loading, error };
}
