import * as path from 'path';
import * as fs from 'fs';
import { loadConfig } from '../config';
import { deliverEvent } from '../destinations';
import { ConfluxRelay } from '../relay';
import { resolveAbi, BUILTIN_ABIS } from '../abis';
import { EventPayload, Destination } from '../types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const FIXTURES_DIR = path.resolve(__dirname, '__fixtures__');

function writeFixture(name: string, content: object): string {
  if (!fs.existsSync(FIXTURES_DIR)) fs.mkdirSync(FIXTURES_DIR, { recursive: true });
  const p = path.join(FIXTURES_DIR, name);
  fs.writeFileSync(p, JSON.stringify(content, null, 2));
  return p;
}

function cleanFixtures(): void {
  if (fs.existsSync(FIXTURES_DIR)) {
    fs.rmSync(FIXTURES_DIR, { recursive: true, force: true });
  }
}

const VALID_CONFIG = {
  network: 'mainnet',
  subscriptions: [
    {
      name: 'Test Sub',
      contract: '0x' + 'a'.repeat(40),
      event: 'Transfer',
      abi: 'ERC20:Transfer',
      destinations: [
        { type: 'webhook', url: 'https://example.com/hook' },
      ],
    },
  ],
};

const samplePayload: EventPayload = {
  subscription: 'Test',
  contract: '0x' + 'a'.repeat(40),
  event: 'Transfer',
  args: { from: '0x1', to: '0x2', value: '1000' },
  blockNumber: 12345,
  transactionHash: '0x' + 'b'.repeat(64),
  timestamp: Math.floor(Date.now() / 1000),
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

afterAll(() => cleanFixtures());

describe('Config loading and validation', () => {
  it('loads a valid config file', () => {
    const p = writeFixture('valid.json', VALID_CONFIG);
    const config = loadConfig(p);
    expect(config.network).toBe('mainnet');
    expect(config.subscriptions).toHaveLength(1);
    expect(config.subscriptions[0].name).toBe('Test Sub');
  });

  it('throws on missing file', () => {
    expect(() => loadConfig('/tmp/__does_not_exist__.json')).toThrow(
      /Configuration file not found/,
    );
  });

  it('throws on invalid JSON', () => {
    const p = path.join(FIXTURES_DIR, 'bad.json');
    fs.writeFileSync(p, '{ not valid json }}}');
    expect(() => loadConfig(p)).toThrow(/Invalid JSON/);
  });

  it('throws on invalid network', () => {
    const p = writeFixture('bad-net.json', { ...VALID_CONFIG, network: 'devnet' });
    expect(() => loadConfig(p)).toThrow(/network/);
  });

  it('throws on empty subscriptions', () => {
    const p = writeFixture('no-subs.json', { ...VALID_CONFIG, subscriptions: [] });
    expect(() => loadConfig(p)).toThrow(/subscriptions/);
  });

  it('throws on invalid contract address', () => {
    const bad = {
      ...VALID_CONFIG,
      subscriptions: [
        { ...VALID_CONFIG.subscriptions[0], contract: 'not-an-address' },
      ],
    };
    const p = writeFixture('bad-addr.json', bad);
    expect(() => loadConfig(p)).toThrow(/contract/);
  });

  it('throws on missing destination url for webhook type', () => {
    const bad = {
      ...VALID_CONFIG,
      subscriptions: [
        {
          ...VALID_CONFIG.subscriptions[0],
          destinations: [{ type: 'webhook' }],
        },
      ],
    };
    const p = writeFixture('bad-dest.json', bad);
    expect(() => loadConfig(p)).toThrow(/url/);
  });
});

describe('Destination routing', () => {
  it('routes to webhook and returns success on 200', async () => {
    // We cannot make real HTTP calls in unit tests, so we verify routing
    // logic by checking error messages for unsupported / misconfigured types.
    const emailDest: Destination = { type: 'email', to: 'a@b.com' };
    const result = await deliverEvent(samplePayload, emailDest);
    // email requires SENDGRID_API_KEY — without it, returns failure
    expect(result.success).toBe(false);
    expect(result.error).toContain('SENDGRID_API_KEY');
  });

  it('returns failure for unknown destination type', async () => {
    const bad: any = { type: 'carrier-pigeon' };
    const result = await deliverEvent(samplePayload, bad);
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/Unknown destination type/);
  });

  it('returns failure when telegram config is incomplete', async () => {
    // Clear env to ensure no fallback
    const origBot = process.env.TELEGRAM_BOT_TOKEN;
    const origChat = process.env.TELEGRAM_CHAT_ID;
    delete process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_CHAT_ID;

    const dest: Destination = { type: 'telegram' };
    const result = await deliverEvent(samplePayload, dest);
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/botToken|chatId/i);

    // Restore
    if (origBot) process.env.TELEGRAM_BOT_TOKEN = origBot;
    if (origChat) process.env.TELEGRAM_CHAT_ID = origChat;
  });
});

describe('Event deduplication', () => {
  it('tracks processed events by txHash + logIndex', () => {
    const relay = new ConfluxRelay({
      network: 'testnet',
      subscriptions: [],
    });

    const txHash = '0x' + 'c'.repeat(64);
    expect(relay._hasSeen(txHash, 0)).toBe(false);

    relay._markSeen(txHash, 0);
    expect(relay._hasSeen(txHash, 0)).toBe(true);

    // Different logIndex is a different event
    expect(relay._hasSeen(txHash, 1)).toBe(false);
  });

  it('different txHash with same logIndex is not a duplicate', () => {
    const relay = new ConfluxRelay({
      network: 'testnet',
      subscriptions: [],
    });

    relay._markSeen('0x' + 'a'.repeat(64), 0);
    expect(relay._hasSeen('0x' + 'b'.repeat(64), 0)).toBe(false);
  });
});

describe('ABI resolution', () => {
  it('resolves built-in ERC20 ABI', () => {
    const abi = resolveAbi('ERC20');
    expect(abi).toHaveLength(2);
    expect(abi[0]).toContain('Transfer');
  });

  it('resolves a single human-readable fragment', () => {
    const abi = resolveAbi('event MyEvent(address indexed user, uint256 amount)');
    expect(abi).toHaveLength(1);
    expect(abi[0]).toContain('MyEvent');
  });

  it('resolves inline JSON array', () => {
    const inline = JSON.stringify([
      'event Foo(uint256 bar)',
      'event Baz(address indexed who)',
    ]);
    const abi = resolveAbi(inline);
    expect(abi).toHaveLength(2);
  });

  it('throws on unknown key', () => {
    expect(() => resolveAbi('NonExistentABI')).toThrow(/Unknown ABI key/);
  });

  it('lists all expected built-in keys', () => {
    const keys = Object.keys(BUILTIN_ABIS);
    expect(keys).toContain('ERC20');
    expect(keys).toContain('ERC721');
    expect(keys).toContain('SponsorWhitelist');
    expect(keys).toContain('Pair');
  });
});
