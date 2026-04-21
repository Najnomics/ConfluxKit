import {
  useGasSponsor,
  useAxCNH,
  useDForce,
  useSFX,
  usePythPrice,
  useConfluxNetwork,
} from '../hooks';

import {
  CHAIN_ID_MAINNET,
  CHAIN_ID_TESTNET,
  RPC_URL_MAINNET,
  SPONSOR_WHITELIST_CONTROL,
  MAINNET_ADDRESSES,
  PYTH_FEED_IDS,
  SPONSOR_WHITELIST_CONTROL_ABI,
  ERC20_ABI,
  PYTH_ABI,
  DFORCE_ITOKEN_ABI,
  SFX_STAKING_ABI,
} from '../constants';

describe('@confluxkit/react hooks exports', () => {
  it('useGasSponsor is exported and is a function', () => {
    expect(typeof useGasSponsor).toBe('function');
  });

  it('useAxCNH is exported and is a function', () => {
    expect(typeof useAxCNH).toBe('function');
  });

  it('useDForce is exported and is a function', () => {
    expect(typeof useDForce).toBe('function');
  });

  it('useSFX is exported and is a function', () => {
    expect(typeof useSFX).toBe('function');
  });

  it('usePythPrice is exported and is a function', () => {
    expect(typeof usePythPrice).toBe('function');
  });

  it('useConfluxNetwork is exported and is a function', () => {
    expect(typeof useConfluxNetwork).toBe('function');
  });
});

describe('@confluxkit/react constants exports', () => {
  it('exports chain IDs', () => {
    expect(CHAIN_ID_MAINNET).toBe(1030);
    expect(CHAIN_ID_TESTNET).toBe(71);
  });

  it('exports RPC URL', () => {
    expect(RPC_URL_MAINNET).toBe('https://evm.confluxrpc.com');
  });

  it('exports SponsorWhitelistControl address', () => {
    expect(SPONSOR_WHITELIST_CONTROL).toBe('0x0888000000000000000000000000000000000001');
  });

  it('exports mainnet protocol addresses', () => {
    expect(MAINNET_ADDRESSES.axCNH).toBeDefined();
    expect(MAINNET_ADDRESSES.dForceUnitroller).toBeDefined();
    expect(MAINNET_ADDRESSES.pyth).toBeDefined();
    expect(MAINNET_ADDRESSES.shuiStaking).toBeDefined();
    expect(MAINNET_ADDRESSES.sfxToken).toBeDefined();
  });

  it('exports Pyth feed IDs', () => {
    expect(PYTH_FEED_IDS.CFX_USD).toBeDefined();
    expect(PYTH_FEED_IDS.USDT_USD).toBeDefined();
    expect(PYTH_FEED_IDS.AXCNH_CNH).toBeDefined();
  });

  it('exports ABI fragments as arrays', () => {
    expect(Array.isArray(SPONSOR_WHITELIST_CONTROL_ABI)).toBe(true);
    expect(Array.isArray(ERC20_ABI)).toBe(true);
    expect(Array.isArray(PYTH_ABI)).toBe(true);
    expect(Array.isArray(DFORCE_ITOKEN_ABI)).toBe(true);
    expect(Array.isArray(SFX_STAKING_ABI)).toBe(true);
  });

  it('SponsorWhitelistControl ABI has expected functions', () => {
    const abiStr = SPONSOR_WHITELIST_CONTROL_ABI.join(' ');
    expect(abiStr).toContain('getSponsorForGas');
    expect(abiStr).toContain('getSponsoredBalanceForGas');
    expect(abiStr).toContain('setSponsorForGas');
    expect(abiStr).toContain('addPrivilege');
    expect(abiStr).toContain('isAllWhitelisted');
  });

  it('ERC20 ABI has expected functions', () => {
    const abiStr = ERC20_ABI.join(' ');
    expect(abiStr).toContain('balanceOf');
    expect(abiStr).toContain('totalSupply');
    expect(abiStr).toContain('decimals');
    expect(abiStr).toContain('symbol');
    expect(abiStr).toContain('transfer');
    expect(abiStr).toContain('approve');
    expect(abiStr).toContain('allowance');
  });
});
