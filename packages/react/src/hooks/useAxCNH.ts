import { useState, useEffect, useCallback, useRef } from 'react';
import { ethers } from 'ethers';
import {
  MAINNET_ADDRESSES,
  ERC20_ABI,
  RPC_URL_MAINNET,
  DEFAULT_REFRESH_INTERVAL,
} from '../constants';

export interface UseAxCNHResult {
  /** Account balance in human-readable units */
  balance: string | null;
  /** Total token supply in human-readable units */
  totalSupply: string | null;
  /** Token decimals */
  decimals: number | null;
  /** Token symbol */
  symbol: string | null;
  /** Whether data is currently loading */
  loading: boolean;
  /** Error message if something went wrong */
  error: string | null;
}

/**
 * React hook for reading AxCNH (Anchored CNH stablecoin) token data.
 *
 * @param account - Wallet address to query balance for (optional)
 * @param rpcUrl - RPC endpoint (defaults to Conflux eSpace mainnet)
 * @returns Token state
 */
export function useAxCNH(
  account?: string,
  rpcUrl: string = RPC_URL_MAINNET,
): UseAxCNHResult {
  const [balance, setBalance] = useState<string | null>(null);
  const [totalSupply, setTotalSupply] = useState<string | null>(null);
  const [decimals, setDecimals] = useState<number | null>(null);
  const [symbol, setSymbol] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const provider = new ethers.JsonRpcProvider(rpcUrl);
      const contract = new ethers.Contract(MAINNET_ADDRESSES.axCNH, ERC20_ABI, provider);

      const [tokenDecimals, tokenSymbol, supply] = await Promise.all([
        contract.decimals() as Promise<bigint>,
        contract.symbol() as Promise<string>,
        contract.totalSupply() as Promise<bigint>,
      ]);

      const dec = Number(tokenDecimals);
      setDecimals(dec);
      setSymbol(tokenSymbol);
      setTotalSupply(ethers.formatUnits(supply, dec));

      if (account && ethers.isAddress(account)) {
        const bal = (await contract.balanceOf(account)) as bigint;
        setBalance(ethers.formatUnits(bal, dec));
      } else {
        setBalance(null);
      }

      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch AxCNH data');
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

  return { balance, totalSupply, decimals, symbol, loading, error };
}
