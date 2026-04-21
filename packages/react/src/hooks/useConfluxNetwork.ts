import { useState, useEffect, useCallback } from 'react';
import {
  CHAIN_ID_MAINNET,
  CHAIN_ID_TESTNET,
  RPC_URL_MAINNET,
  RPC_URL_TESTNET,
  EXPLORER_URL_MAINNET,
  EXPLORER_URL_TESTNET,
} from '../constants';

export interface UseConfluxNetworkResult {
  /** Current chain ID (null if no wallet connected) */
  chainId: number | null;
  /** Whether connected to Conflux eSpace mainnet */
  isMainnet: boolean;
  /** Whether connected to Conflux eSpace testnet */
  isTestnet: boolean;
  /** Human-readable network name */
  networkName: string;
  /** RPC URL for the current network */
  rpcUrl: string;
  /** Block explorer URL for the current network */
  explorerUrl: string;
  /** Request wallet to switch to mainnet */
  switchToMainnet: () => Promise<void>;
  /** Request wallet to switch to testnet */
  switchToTestnet: () => Promise<void>;
}

function getEthereum(): any | null {
  if (typeof window !== 'undefined' && (window as any).ethereum) {
    return (window as any).ethereum;
  }
  return null;
}

/**
 * React hook for detecting and switching Conflux eSpace networks.
 *
 * Listens for wallet network changes and provides helpers to switch
 * between mainnet and testnet.
 *
 * @returns Network state and switching helpers
 */
export function useConfluxNetwork(): UseConfluxNetworkResult {
  const [chainId, setChainId] = useState<number | null>(null);

  const isMainnet = chainId === CHAIN_ID_MAINNET;
  const isTestnet = chainId === CHAIN_ID_TESTNET;

  const networkName = isMainnet
    ? 'Conflux eSpace'
    : isTestnet
      ? 'Conflux eSpace Testnet'
      : chainId !== null
        ? `Unknown (${chainId})`
        : 'Not Connected';

  const rpcUrl = isTestnet ? RPC_URL_TESTNET : RPC_URL_MAINNET;
  const explorerUrl = isTestnet ? EXPLORER_URL_TESTNET : EXPLORER_URL_MAINNET;

  useEffect(() => {
    const ethereum = getEthereum();
    if (!ethereum) return;

    const handleChainChanged = (hexChainId: string) => {
      setChainId(parseInt(hexChainId, 16));
    };

    // Get initial chain ID
    ethereum
      .request({ method: 'eth_chainId' })
      .then((hex: string) => setChainId(parseInt(hex, 16)))
      .catch(() => setChainId(null));

    ethereum.on('chainChanged', handleChainChanged);

    return () => {
      ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, []);

  const switchNetwork = useCallback(async (targetChainId: number) => {
    const ethereum = getEthereum();
    if (!ethereum) {
      throw new Error('No wallet provider found. Connect a wallet first.');
    }

    const hexChainId = '0x' + targetChainId.toString(16);

    try {
      await ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: hexChainId }],
      });
    } catch (switchError: any) {
      // Chain not added to wallet yet — try adding it
      if (switchError.code === 4902) {
        const isMain = targetChainId === CHAIN_ID_MAINNET;
        await ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: hexChainId,
              chainName: isMain ? 'Conflux eSpace' : 'Conflux eSpace Testnet',
              nativeCurrency: { name: 'CFX', symbol: 'CFX', decimals: 18 },
              rpcUrls: [isMain ? RPC_URL_MAINNET : RPC_URL_TESTNET],
              blockExplorerUrls: [isMain ? EXPLORER_URL_MAINNET : EXPLORER_URL_TESTNET],
            },
          ],
        });
      } else {
        throw switchError;
      }
    }
  }, []);

  const switchToMainnet = useCallback(() => switchNetwork(CHAIN_ID_MAINNET), [switchNetwork]);
  const switchToTestnet = useCallback(() => switchNetwork(CHAIN_ID_TESTNET), [switchNetwork]);

  return {
    chainId,
    isMainnet,
    isTestnet,
    networkName,
    rpcUrl,
    explorerUrl,
    switchToMainnet,
    switchToTestnet,
  };
}
