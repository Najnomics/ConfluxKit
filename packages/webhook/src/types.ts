/**
 * @confluxkit/webhook — Type definitions
 */

/** Top-level relay configuration, typically loaded from conflux-hooks.json. */
export interface WebhookConfig {
  /** Target Conflux eSpace network. */
  network: 'mainnet' | 'testnet';
  /** Optional RPC override (HTTP or WebSocket). Defaults per network. */
  rpc?: string;
  /** List of on-chain event subscriptions. */
  subscriptions: Subscription[];
}

/** A single event subscription. */
export interface Subscription {
  /** Human-readable label shown in logs and messages. */
  name: string;
  /** Contract address on Conflux eSpace (hex, 0x-prefixed). */
  contract: string;
  /** Solidity event name to listen for (e.g. "Transfer"). */
  event: string;
  /** ABI key — either a built-in name (see abis.ts) or inline JSON ABI fragment. */
  abi: string;
  /** Optional topic filters (indexed params). */
  filter?: Record<string, any>;
  /** Where to deliver matched events. */
  destinations: Destination[];
}

/** Delivery target for a matched event. */
export interface Destination {
  type: 'telegram' | 'discord' | 'slack' | 'webhook' | 'email';

  // — Telegram —
  chatId?: string;
  botToken?: string;
  /** Handlebars-style template for the Telegram message body. */
  message?: string;

  // — Discord —
  webhookUrl?: string;

  // — Slack —
  slackWebhookUrl?: string;

  // — Generic webhook —
  url?: string;
  headers?: Record<string, string>;

  // — Email (SendGrid) —
  to?: string;
  subject?: string;
  sendgridApiKey?: string;
}

/** Normalised payload passed to every destination handler. */
export interface EventPayload {
  /** Subscription name that matched this event. */
  subscription: string;
  /** Contract address that emitted the event. */
  contract: string;
  /** Event name. */
  event: string;
  /** Decoded event arguments keyed by parameter name. */
  args: Record<string, any>;
  /** Block number where the event was mined. */
  blockNumber: number;
  /** Transaction hash. */
  transactionHash: string;
  /** Unix epoch seconds (approximated from block). */
  timestamp: number;
}

/** Internal tracking entry for deduplication and retry. */
export interface ProcessedEvent {
  txHash: string;
  logIndex: number;
  processedAt: number;
}

/** Result of a single delivery attempt. */
export interface DeliveryResult {
  destination: Destination;
  success: boolean;
  error?: string;
  attempts: number;
}
