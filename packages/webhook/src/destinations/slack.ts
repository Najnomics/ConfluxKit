import axios from 'axios';
import { Destination, EventPayload } from '../types';

/**
 * Build a Slack Block Kit message from an event payload.
 */
function buildBlocks(payload: EventPayload) {
  const argFields = Object.entries(payload.args).map(([key, value]) => ({
    type: 'mrkdwn' as const,
    text: `*${key}:*\n\`${String(value)}\``,
  }));

  return {
    blocks: [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: `${payload.subscription} — ${payload.event}`,
          emoji: true,
        },
      },
      {
        type: 'section',
        fields: [
          { type: 'mrkdwn', text: `*Contract:*\n\`${payload.contract}\`` },
          { type: 'mrkdwn', text: `*Block:*\n${payload.blockNumber}` },
          { type: 'mrkdwn', text: `*Tx:*\n\`${payload.transactionHash}\`` },
          {
            type: 'mrkdwn',
            text: `*Time:*\n${new Date(payload.timestamp * 1000).toISOString()}`,
          },
        ],
      },
      ...(argFields.length > 0
        ? [
            { type: 'divider' },
            {
              type: 'section',
              fields: argFields.slice(0, 10), // Slack max 10 fields per section
            },
          ]
        : []),
      {
        type: 'context',
        elements: [
          { type: 'mrkdwn', text: 'Sent by *ConfluxKit Webhook Relay*' },
        ],
      },
    ],
  };
}

/**
 * Send an event notification to Slack via incoming webhook.
 */
export async function sendSlack(
  payload: EventPayload,
  config: Destination,
): Promise<void> {
  const webhookUrl = config.slackWebhookUrl;
  if (!webhookUrl) {
    throw new Error('Slack: slackWebhookUrl is required');
  }

  const body = buildBlocks(payload);
  await axios.post(webhookUrl, body, {
    headers: { 'Content-Type': 'application/json' },
  });
}
