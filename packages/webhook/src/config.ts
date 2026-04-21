import * as fs from 'fs';
import * as path from 'path';
import { WebhookConfig } from './types';

const CONFIG_FILENAME = 'conflux-hooks.json';

/**
 * Load and validate a relay configuration file.
 *
 * @param filePath  Explicit path to the JSON config. When omitted the
 *                  loader looks for `conflux-hooks.json` in the current
 *                  working directory.
 */
export function loadConfig(filePath?: string): WebhookConfig {
  const resolved = filePath
    ? path.resolve(filePath)
    : path.resolve(process.cwd(), CONFIG_FILENAME);

  if (!fs.existsSync(resolved)) {
    throw new Error(
      `Configuration file not found: ${resolved}\n` +
        `Run "conflux-relay init" to create a sample configuration.`,
    );
  }

  let raw: string;
  try {
    raw = fs.readFileSync(resolved, 'utf-8');
  } catch (err: any) {
    throw new Error(`Failed to read config file: ${err.message}`);
  }

  let config: any;
  try {
    config = JSON.parse(raw);
  } catch {
    throw new Error(`Invalid JSON in config file: ${resolved}`);
  }

  validate(config, resolved);
  return config as WebhookConfig;
}

// ---------------------------------------------------------------------------
// Validation helpers
// ---------------------------------------------------------------------------

function validate(config: any, filePath: string): void {
  if (!config || typeof config !== 'object') {
    throw new Error(`Config must be a JSON object (${filePath})`);
  }

  // network
  if (!['mainnet', 'testnet'].includes(config.network)) {
    throw new Error(
      `"network" must be "mainnet" or "testnet" (got "${config.network}")`,
    );
  }

  // subscriptions
  if (!Array.isArray(config.subscriptions) || config.subscriptions.length === 0) {
    throw new Error(`"subscriptions" must be a non-empty array`);
  }

  for (let i = 0; i < config.subscriptions.length; i++) {
    validateSubscription(config.subscriptions[i], i);
  }
}

function validateSubscription(sub: any, idx: number): void {
  const prefix = `subscriptions[${idx}]`;

  if (!sub.name || typeof sub.name !== 'string') {
    throw new Error(`${prefix}.name is required`);
  }
  if (!sub.contract || typeof sub.contract !== 'string') {
    throw new Error(`${prefix}.contract is required`);
  }
  if (!/^0x[0-9a-fA-F]{40}$/.test(sub.contract)) {
    throw new Error(`${prefix}.contract must be a valid 0x address`);
  }
  if (!sub.event || typeof sub.event !== 'string') {
    throw new Error(`${prefix}.event is required`);
  }
  if (!sub.abi || typeof sub.abi !== 'string') {
    throw new Error(`${prefix}.abi is required`);
  }
  if (!Array.isArray(sub.destinations) || sub.destinations.length === 0) {
    throw new Error(`${prefix}.destinations must be a non-empty array`);
  }

  for (let j = 0; j < sub.destinations.length; j++) {
    validateDestination(sub.destinations[j], `${prefix}.destinations[${j}]`);
  }
}

const VALID_DEST_TYPES = ['telegram', 'discord', 'slack', 'webhook', 'email'] as const;

function validateDestination(dest: any, prefix: string): void {
  if (!VALID_DEST_TYPES.includes(dest.type)) {
    throw new Error(
      `${prefix}.type must be one of ${VALID_DEST_TYPES.join(', ')} (got "${dest.type}")`,
    );
  }

  switch (dest.type) {
    case 'telegram':
      if (!dest.chatId && !process.env.TELEGRAM_CHAT_ID) {
        throw new Error(`${prefix}: Telegram destination requires chatId or TELEGRAM_CHAT_ID env`);
      }
      if (!dest.botToken && !process.env.TELEGRAM_BOT_TOKEN) {
        throw new Error(`${prefix}: Telegram destination requires botToken or TELEGRAM_BOT_TOKEN env`);
      }
      break;
    case 'discord':
      if (!dest.webhookUrl) {
        throw new Error(`${prefix}: Discord destination requires webhookUrl`);
      }
      break;
    case 'slack':
      if (!dest.slackWebhookUrl) {
        throw new Error(`${prefix}: Slack destination requires slackWebhookUrl`);
      }
      break;
    case 'webhook':
      if (!dest.url) {
        throw new Error(`${prefix}: Webhook destination requires url`);
      }
      break;
    case 'email':
      if (!dest.to) {
        throw new Error(`${prefix}: Email destination requires "to" address`);
      }
      break;
  }
}
