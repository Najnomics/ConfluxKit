/**
 * @confluxkit/webhook
 *
 * Zero-infrastructure webhook relay for Conflux eSpace.
 * Subscribe to on-chain events; deliver to Telegram, Discord, Slack, or HTTP.
 *
 * @example
 * ```ts
 * import { ConfluxRelay, loadConfig } from '@confluxkit/webhook';
 *
 * const config = loadConfig('./conflux-hooks.json');
 * const relay = new ConfluxRelay(config);
 *
 * relay.on('event', (payload) => {
 *   console.log('Event received:', payload);
 * });
 *
 * await relay.start();
 * ```
 */

export { ConfluxRelay } from './relay';
export { loadConfig } from './config';
export { resolveAbi, BUILTIN_ABIS } from './abis';
export { deliverEvent } from './destinations';
export type {
  WebhookConfig,
  Subscription,
  Destination,
  EventPayload,
  DeliveryResult,
  ProcessedEvent,
} from './types';
