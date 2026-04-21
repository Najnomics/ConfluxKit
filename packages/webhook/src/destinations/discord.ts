import axios from 'axios';
import { Destination, EventPayload } from '../types';

/**
 * Build a Discord embed from an event payload.
 */
function buildEmbed(payload: EventPayload) {
  const fields = Object.entries(payload.args).map(([name, value]) => ({
    name,
    value: String(value),
    inline: String(value).length < 42,
  }));

  return {
    embeds: [
      {
        title: `${payload.subscription} — ${payload.event}`,
        color: 0x1e90ff, // Conflux blue
        fields: [
          { name: 'Contract', value: `\`${payload.contract}\``, inline: false },
          { name: 'Block', value: String(payload.blockNumber), inline: true },
          {
            name: 'Time',
            value: new Date(payload.timestamp * 1000).toISOString(),
            inline: true,
          },
          { name: 'Tx Hash', value: `\`${payload.transactionHash}\``, inline: false },
          ...fields,
        ],
        footer: { text: 'ConfluxKit Webhook Relay' },
        timestamp: new Date(payload.timestamp * 1000).toISOString(),
      },
    ],
  };
}

/**
 * Send an event notification to a Discord channel via webhook URL.
 */
export async function sendDiscord(
  payload: EventPayload,
  config: Destination,
): Promise<void> {
  const webhookUrl = config.webhookUrl;
  if (!webhookUrl) {
    throw new Error('Discord: webhookUrl is required');
  }

  const body = buildEmbed(payload);
  await axios.post(webhookUrl, body, {
    headers: { 'Content-Type': 'application/json' },
  });
}
