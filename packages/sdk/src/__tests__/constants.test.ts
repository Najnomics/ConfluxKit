import {
  getContractAddress,
  CHAIN_ID_MAINNET,
  CHAIN_ID_TESTNET,
  RPC_URL_MAINNET,
  RPC_URL_TESTNET,
  SPONSOR_WHITELIST_CONTROL,
  STAKING_CONTRACT,
  PYTH_FEED_IDS,
} from '../constants';
import { confluxESpace, confluxESpaceTestnet } from '../chains';

describe('constants', () => {
  test('chain IDs are correct', () => {
    expect(CHAIN_ID_MAINNET).toBe(1030);
    expect(CHAIN_ID_TESTNET).toBe(71);
  });

  test('RPC URLs are defined and start with https', () => {
    expect(RPC_URL_MAINNET).toMatch(/^https:\/\//);
    expect(RPC_URL_TESTNET).toMatch(/^https:\/\//);
  });

  test('built-in contract addresses are valid hex', () => {
    expect(SPONSOR_WHITELIST_CONTROL).toMatch(/^0x[0-9a-fA-F]{40}$/);
    expect(STAKING_CONTRACT).toMatch(/^0x[0-9a-fA-F]{40}$/);
  });

  test('Pyth feed IDs are defined and are 66-char hex strings', () => {
    expect(PYTH_FEED_IDS.CFX_USD).toMatch(/^0x[0-9a-fA-F]{64}$/);
    expect(PYTH_FEED_IDS.USDT_USD).toMatch(/^0x[0-9a-fA-F]{64}$/);
    expect(PYTH_FEED_IDS.AXCNH_CNH).toMatch(/^0x[0-9a-fA-F]{64}$/);
  });
});

describe('getContractAddress', () => {
  test('returns valid mainnet addresses', () => {
    const addr = getContractAddress('dForceUnitroller', 'mainnet');
    expect(addr).toMatch(/^0x[0-9a-fA-F]{40}$/);
  });

  test('returns valid testnet addresses', () => {
    const addr = getContractAddress('dForceUnitroller', 'testnet');
    expect(addr).toMatch(/^0x[0-9a-fA-F]{40}$/);
  });

  test('returns different addresses for different protocols', () => {
    const a = getContractAddress('dForceUnitroller', 'mainnet');
    const b = getContractAddress('axCNH', 'mainnet');
    expect(a).not.toBe(b);
  });

  test('returns addresses for all known protocols', () => {
    const protocols = [
      'dForceUnitroller',
      'shuiStaking',
      'sfxToken',
      'wallFreeXRouter',
      'axCNH',
      'usdt0',
      'pyth',
    ] as const;

    for (const p of protocols) {
      const addr = getContractAddress(p, 'mainnet');
      expect(addr).toBeDefined();
      expect(typeof addr).toBe('string');
    }
  });
});

describe('chain configs', () => {
  test('confluxESpace has correct mainnet ID', () => {
    expect(confluxESpace.id).toBe(1030);
    expect(confluxESpace.name).toBe('Conflux eSpace');
    expect(confluxESpace.nativeCurrency.symbol).toBe('CFX');
    expect(confluxESpace.nativeCurrency.decimals).toBe(18);
  });

  test('confluxESpaceTestnet has correct testnet ID', () => {
    expect(confluxESpaceTestnet.id).toBe(71);
    expect(confluxESpaceTestnet.testnet).toBe(true);
  });

  test('chain configs have RPC URLs', () => {
    expect(confluxESpace.rpcUrls.default.http.length).toBeGreaterThan(0);
    expect(confluxESpaceTestnet.rpcUrls.default.http.length).toBeGreaterThan(0);
  });

  test('chain configs have block explorers', () => {
    expect(confluxESpace.blockExplorers.default.url).toMatch(/^https:\/\//);
    expect(confluxESpaceTestnet.blockExplorers.default.url).toMatch(/^https:\/\//);
  });
});
