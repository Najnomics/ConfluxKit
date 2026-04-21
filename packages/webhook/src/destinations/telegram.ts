import axios from 'axios';
import { Destination, EventPayload } from '../types';

const TELEGRAM_API = 'https://api.telegram.org';

/**
 * Format event payload into a Telegram-friendly MarkdownV2 message.
 */
function formatMessage(payload: EventPayload, template?: string): string {
  if (template) {
    return template
      .replace(/\{\{subscription\}\}/g, payload.subscription)
      .replace(/\{\{contract\}\}/g, payload.contract)
      .replace(/\{\{event\}\}/g, payload.event)
      .replace(/\{\{blockNumber\}\}/g, String(payload.blockNumber))
      .replace(/\{\{transactionHash\}\}/g, payload.transactionHash)
      .replace(/\{\{timestamp\}\}/g, new Date(payload.timestamp * 1000).toISOString())
      .replace(/\{\{args\.(\w+)\}\}/g, (_, key) => String(payload.args[key] ?? ''));
  }

  const argsLines = Object.entries(payload.args)
    .map(([k, v]) => `  ${k}: ${String(v)}`)
    .join('\n');

  return [
    `\u{1F514} *${payload.subscription}*`,
    `Event: \`${payload.event}\``,
    `Contract: \`${payload.contract}\``,
    `Block: ${payload.blockNumber}`,
    `Tx: \`${payload.transactionHash}\``,
    `Time: ${new Date(payload.timestamp * 1000).toISOString()}`,
    '',
    'Arguments:',
    '```',
    argsLines,
    '```',
  ].join('\n');
}

/**
 * Send a formatted event notification to a Telegram chat.
 */
export async function sendTelegram(
  payload: EventPayload,
  config: Destination,
): Promise<void> {
  const botToken = config.botToken || process.env.TELEGRAM_BOT_TOKEN;
  const chatId = config.chatId || process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    throw new Error('Telegram: botToken and chatId are required');
  }

  const text = formatMessage(payload, config.message);
  const url = `${TELEGRAM_API}/bot${botToken}/sendMessage`;

  await axios.post(url, {
    chat_id: chatId,
    text,
    parse_mode: 'Markdown',
    disable_web_page_preview: true,
  });
}
