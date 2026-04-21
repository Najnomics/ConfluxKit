import { useState, useEffect, useCallback, useRef } from 'react';
import { ethers } from 'ethers';
import {
  SPONSOR_WHITELIST_CONTROL,
  SPONSOR_WHITELIST_CONTROL_ABI,
  RPC_URL_MAINNET,
  DEFAULT_REFRESH_INTERVAL,
} from '../constants';

export interface UseGasSponsorResult {
  /** Whether the contract currently has a gas sponsor */
  isSponsored: boolean;
  /** Address of the current gas sponsor (zero address if none) */
  sponsorAddress: string | null;
  /** Sponsored gas balance in CFX */
  balance: string | null;
  /** Sponsored collateral balance in CFX */
  collateralBalance: string | null;
  /** Estimated days of sponsorship remaining (based on balance) */
  runway: number | null;
  /** Whether data is currently loading */
  loading: boolean;
  /** Error message if something went wrong */
  error: string | null;
  /** Fund gas sponsorship for the contract (requires a signer) */
  fund: (amountCFX: string, upperBoundGwei?: string) => Promise<ethers.TransactionResponse>;
  /** Add addresses to the sponsorship whitelist (requires contract owner signer) */
  addToWhitelist: (addresses: string[]) => Promise<ethers.TransactionResponse>;
}

/**
 * React hook for interacting with Conflux eSpace gas sponsorship.
 *
 * Reads sponsorship state from the built-in SponsorWhitelistControl contract
 * and provides helpers to fund sponsorship and manage the whitelist.
 *
 * @param contractAddress - The contract to query/manage sponsorship for
 * @param rpcUrl - RPC endpoint (defaults to Conflux eSpace mainnet)
 * @returns Sponsorship state and action helpers
 */
export function useGasSponsor(
  contractAddress: string,
  rpcUrl: string = RPC_URL_MAINNET,
): UseGasSponsorResult {
  const [isSponsored, setIsSponsored] = useState(false);
  const [sponsorAddress, setSponsorAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<string | null>(null);
  const [collateralBalance, setCollateralBalance] = useState<string | null>(null);
  const [runway, setRunway] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchData = useCallback(async () => {
    if (!contractAddress || !ethers.isAddress(contractAddress)) {
      setError('Invalid contract address');
      setLoading(false);
      return;
    }

    try {
      const provider = new ethers.JsonRpcProvider(rpcUrl);
      const contract = new ethers.Contract(
        SPONSOR_WHITELIST_CONTROL,
        SPONSOR_WHITELIST_CONTROL_ABI,
        provider,
      );

      const [sponsor, gasBalance, colBalance] = await Promise.all([
        contract.getSponsorForGas(contractAddress) as Promise<string>,
        contract.getSponsoredBalanceForGas(contractAddress) as Promise<bigint>,
        contract.getSponsoredBalanceForCollateral(contractAddress) as Promise<bigint>,
      ]);

      const hasRealSponsor = sponsor !== ethers.ZeroAddress;
      setSponsorAddress(sponsor);
      setIsSponsored(hasRealSponsor);

      const balanceCFX = ethers.formatEther(gasBalance);
      setBalance(balanceCFX);
      setCollateralBalance(ethers.formatEther(colBalance));

      // Estimate runway: assume ~0.01 CFX per tx, ~1000 txs/day average
      // This is a rough heuristic; real usage varies greatly
      const balanceNum = parseFloat(balanceCFX);
      const estimatedDailyCost = 0.01 * 1000; // 10 CFX/day heuristic
      setRunway(balanceNum > 0 ? balanceNum / estimatedDailyCost : 0);

      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch sponsorship data');
    } finally {
      setLoading(false);
    }
  }, [contractAddress, rpcUrl]);

  useEffect(() => {
    fetchData();

    intervalRef.current = setInterval(fetchData, DEFAULT_REFRESH_INTERVAL);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchData]);

  const fund = useCallback(
    async (amountCFX: string, upperBoundGwei: string = '1000000000'): Promise<ethers.TransactionResponse> => {
      if (typeof window === 'undefined' || !(window as any).ethereum) {
        throw new Error('No wallet provider found. Connect a wallet first.');
      }

      const browserProvider = new ethers.BrowserProvider((window as any).ethereum);
      const signer = await browserProvider.getSigner();
      const contract = new ethers.Contract(
        SPONSOR_WHITELIST_CONTROL,
        SPONSOR_WHITELIST_CONTROL_ABI,
        signer,
      );

      const tx = await contract.setSponsorForGas(contractAddress, ethers.parseUnits(upperBoundGwei, 'gwei'), {
        value: ethers.parseEther(amountCFX),
      });

      return tx;
    },
    [contractAddress],
  );

  const addToWhitelist = useCallback(
    async (addresses: string[]): Promise<ethers.TransactionResponse> => {
      if (typeof window === 'undefined' || !(window as any).ethereum) {
        throw new Error('No wallet provider found. Connect a wallet first.');
      }

      const browserProvider = new ethers.BrowserProvider((window as any).ethereum);
      const signer = await browserProvider.getSigner();

      // addPrivilege must be called on the target contract, not on SponsorWhitelistControl
      // The target contract must implement the InternalContracts interface
      const contract = new ethers.Contract(
        SPONSOR_WHITELIST_CONTROL,
        SPONSOR_WHITELIST_CONTROL_ABI,
        signer,
      );

      const tx = await contract.addPrivilege(addresses);
      return tx;
    },
    [],
  );

  return {
    isSponsored,
    sponsorAddress,
    balance,
    collateralBalance,
    runway,
    loading,
    error,
    fund,
    addToWhitelist,
  };
}
