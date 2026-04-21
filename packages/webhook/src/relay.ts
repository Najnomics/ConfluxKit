import { ethers } from 'ethers';
import { EventEmitter } from 'events';
import {
  WebhookConfig,
  Subscription,
  EventPayload,
  ProcessedEvent,
  DeliveryResult,
} from './types';
import { resolveAbi } from './abis';
import { deliverEvent } from './destinations';

/** Default RPC endpoints for Conflux eSpace. */
const DEFAULT_RPC: Record<string, string> = {
  mainnet: 'https://evm.confluxrpc.com',
  testnet: 'https://evmtestnet.confluxrpc.com',
};

/** Polling interval in ms when using HTTP RPC (no WebSocket). */
const POLL_INTERVAL_MS = 4_000;

/** Maximum number of delivery retries per destination. */
const MAX_RETRIES = 3;

/** How long to keep dedup entries (10 minutes). */
const DEDUP_TTL_MS = 10 * 60 * 1000;

/**
 * ConfluxRelay — the main event subscription and delivery engine.
 *
 * Subscribes to on-chain events via ethers.js, deduplicates against
 * Tree-Graph uncle-block replays, and fans out to configured destinations
 * with retry logic.
 */
export class ConfluxRelay extends EventEmitter {
  private config: WebhookConfig;
  private provider: ethers.JsonRpcProvider | ethers.WebSocketProvider | null = null;
  private contracts: { contract: ethers.Contract; subscription: Subscription }[] = [];
  private processedEvents: Map<string, ProcessedEvent> = new Map();
  private cleanupTimer: NodeJS.Timeout | null = null;
  private pollTimers: NodeJS.Timeout[] = [];
  private running = false;
  private lastBlocks: Map<string, number> = new Map();

  constructor(config: WebhookConfig) {
    super();
    this.config = config;
  }

  // -----------------------------------------------------------------------
  // Public API
  // -----------------------------------------------------------------------

  /** Start listening for events on all configured subscriptions. */
  async start(): Promise<void> {
    if (this.running) return;
    this.running = true;

    const rpcUrl = this.config.rpc || DEFAULT_RPC[this.config.network];
    this.log(`Connecting to ${rpcUrl} (${this.config.network})`);

    const isWs = rpcUrl.startsWith('ws://') || rpcUrl.startsWith('wss://');

    if (isWs) {
      this.provider = new ethers.WebSocketProvider(rpcUrl);
    } else {
      this.provider = new ethers.JsonRpcProvider(rpcUrl);
    }

    // Verify connectivity
    try {
      const blockNumber = await this.provider.getBlockNumber();
      this.log(`Connected — current block: ${blockNumber}`);
    } catch (err: any) {
      throw new Error(`Failed to connect to RPC: ${err.message}`);
    }

    // Set up subscriptions
    for (const sub of this.config.subscriptions) {
      await this.subscribe(sub);
    }

    // Periodic cleanup of the dedup map
    this.cleanupTimer = setInterval(() => this.cleanupDedup(), DEDUP_TTL_MS);

    this.log(`Relay started — ${this.config.subscriptions.length} subscription(s) active`);
  }

  /** Gracefully stop all subscriptions and clean up resources. */
  async stop(): Promise<void> {
    if (!this.running) return;
    this.running = false;

    this.log('Stopping relay...');

    // Clear poll timers
    for (const t of this.pollTimers) clearInterval(t);
    this.pollTimers = [];

    // Remove all contract listeners
    for (const { contract } of this.contracts) {
      contract.removeAllListeners();
    }
    this.contracts = [];

    // Clear dedup cleanup
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }

    // Close WebSocket if applicable
    if (this.provider instanceof ethers.WebSocketProvider) {
      await this.provider.destroy();
    }

    this.provider = null;
    this.processedEvents.clear();
    this.log('Relay stopped');
  }

  // -----------------------------------------------------------------------
  // Subscription setup
  // -----------------------------------------------------------------------

  private async subscribe(sub: Subscription): Promise<void> {
    if (!this.provider) throw new Error('Provider not initialised');

    const abiFragments = resolveAbi(sub.abi);
    const iface = new ethers.Interface(abiFragments);
    const contract = new ethers.Contract(sub.contract, abiFragments, this.provider);

    this.contracts.push({ contract, subscription: sub });

    const isWs = this.provider instanceof ethers.WebSocketProvider;

    if (isWs) {
      // Real-time via WebSocket
      this.setupWsListener(contract, sub, iface);
    } else {
      // Polling fallback for HTTP RPC
      await this.setupPolling(contract, sub, iface);
    }

    this.log(`  [${sub.name}] ${sub.event} on ${sub.contract}`);
  }

  private setupWsListener(
    contract: ethers.Contract,
    sub: Subscription,
    _iface: ethers.Interface,
  ): void {
    const filter = contract.filters[sub.event]?.(...this.buildTopicArgs(sub));

    if (!filter) {
      this.log(`  [${sub.name}] WARNING: event "${sub.event}" not found in ABI`);
      return;
    }

    contract.on(filter, (...args: any[]) => {
      const event = args[args.length - 1] as ethers.EventLog;
      this.handleEvent(sub, event).catch((err) =>
        this.log(`  [${sub.name}] Error handling event: ${err.message}`),
      );
    });
  }

  private async setupPolling(
    contract: ethers.Contract,
    sub: Subscription,
    iface: ethers.Interface,
  ): Promise<void> {
    // Initialise from current block
    const currentBlock = await this.provider!.getBlockNumber();
    const subKey = `${sub.contract}:${sub.event}`;
    this.lastBlocks.set(subKey, currentBlock);

    const poll = async () => {
      if (!this.running || !this.provider) return;

      try {
        const fromBlock = (this.lastBlocks.get(subKey) ?? currentBlock) + 1;
        const toBlock = await this.provider.getBlockNumber();

        if (fromBlock > toBlock) return;

        const topicArgs = this.buildTopicArgs(sub);
        const filter = contract.filters[sub.event]?.(...topicArgs);
        if (!filter) return;

        const logs = await contract.queryFilter(filter, fromBlock, toBlock);

        for (const log of logs) {
          if (log instanceof ethers.EventLog) {
            await this.handleEvent(sub, log);
          }
        }

        this.lastBlocks.set(subKey, toBlock);
      } catch (err: any) {
        this.log(`  [${sub.name}] Poll error: ${err.message}`);
      }
    };

    const timer = setInterval(poll, POLL_INTERVAL_MS);
    this.pollTimers.push(timer);
  }

  // -----------------------------------------------------------------------
  // Event handling + deduplication
  // -----------------------------------------------------------------------

  private async handleEvent(sub: Subscription, event: ethers.EventLog): Promise<void> {
    const dedupKey = `${event.transactionHash}:${event.index}`;

    // Tree-Graph dedup: uncle blocks can replay logs with identical txHash+logIndex
    if (this.processedEvents.has(dedupKey)) return;

    this.processedEvents.set(dedupKey, {
      txHash: event.transactionHash,
      logIndex: event.index,
      processedAt: Date.now(),
    });

    // Build normalised payload
    let timestamp = Math.floor(Date.now() / 1000);
    try {
      const block = await this.provider?.getBlock(event.blockNumber);
      if (block) timestamp = block.timestamp;
    } catch {
      // Fall back to wall-clock time
    }

    const args: Record<string, any> = {};
    if (event.args) {
      const fragment = event.fragment;
      if (fragment && fragment.inputs) {
        fragment.inputs.forEach((input, i) => {
          const val = event.args[i];
          args[input.name] = typeof val === 'bigint' ? val.toString() : val;
        });
      }
    }

    const payload: EventPayload = {
      subscription: sub.name,
      contract: sub.contract,
      event: sub.event,
      args,
      blockNumber: event.blockNumber,
      transactionHash: event.transactionHash,
      timestamp,
    };

    this.emit('event', payload);
    this.log(
      `  [${sub.name}] ${sub.event} in block ${event.blockNumber} tx:${event.transactionHash.slice(0, 10)}...`,
    );

    // Fan out to destinations with retry
    await this.deliver(payload, sub);
  }

  // -----------------------------------------------------------------------
  // Delivery + retry
  // -----------------------------------------------------------------------

  private async deliver(payload: EventPayload, sub: Subscription): Promise<void> {
    for (const dest of sub.destinations) {
      let result: DeliveryResult | null = null;

      for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        result = await deliverEvent(payload, dest, attempt);

        if (result.success) {
          this.log(`    -> ${dest.type}: delivered (attempt ${attempt})`);
          break;
        }

        if (attempt < MAX_RETRIES) {
          const backoffMs = Math.min(1000 * 2 ** (attempt - 1), 8_000);
          this.log(
            `    -> ${dest.type}: failed (attempt ${attempt}/${MAX_RETRIES}): ${result.error} — retrying in ${backoffMs}ms`,
          );
          await sleep(backoffMs);
        } else {
          this.log(
            `    -> ${dest.type}: FAILED after ${MAX_RETRIES} attempts: ${result.error}`,
          );
          this.emit('delivery:failed', { payload, destination: dest, error: result.error });
        }
      }
    }
  }

  // -----------------------------------------------------------------------
  // Helpers
  // -----------------------------------------------------------------------

  /** Build ethers topic-filter arguments from subscription filter config. */
  private buildTopicArgs(sub: Subscription): any[] {
    if (!sub.filter) return [];
    // ethers filter factories accept positional args matching indexed params
    return Object.values(sub.filter);
  }

  /** Remove stale entries from the dedup map. */
  private cleanupDedup(): void {
    const cutoff = Date.now() - DEDUP_TTL_MS;
    let cleaned = 0;
    for (const [key, entry] of this.processedEvents) {
      if (entry.processedAt < cutoff) {
        this.processedEvents.delete(key);
        cleaned++;
      }
    }
    if (cleaned > 0) {
      this.log(`Dedup cleanup: removed ${cleaned} stale entries`);
    }
  }

  private log(msg: string): void {
    const ts = new Date().toISOString().slice(11, 23);
    console.log(`[${ts}] ${msg}`);
  }

  // -----------------------------------------------------------------------
  // Test helpers (package-internal)
  // -----------------------------------------------------------------------

  /** Check whether a given txHash+logIndex has been seen (for testing). */
  _hasSeen(txHash: string, logIndex: number): boolean {
    return this.processedEvents.has(`${txHash}:${logIndex}`);
  }

  /** Mark a txHash+logIndex as seen (for testing). */
  _markSeen(txHash: string, logIndex: number): void {
    this.processedEvents.set(`${txHash}:${logIndex}`, {
      txHash,
      logIndex,
      processedAt: Date.now(),
    });
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
