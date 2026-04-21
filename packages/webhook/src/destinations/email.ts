import axios from 'axios';
import { Destination, EventPayload } from '../types';

/**
 * Send event notification via email using SendGrid API.
 * Requires SENDGRID_API_KEY environment variable.
 */
export async function sendEmail(
  payload: EventPayload,
  destination: Destination
): Promise<void> {
  const apiKey = destination.sendgridApiKey || process.env.SENDGRID_API_KEY;
  if (!apiKey) {
    throw new Error('Email delivery requires SENDGRID_API_KEY environment variable or sendgridApiKey in destination config');
  }

  const to = destination.to;
  if (!to) {
    throw new Error('Email destination requires "to" field');
  }

  const subject = destination.subject || `[ConfluxKit] ${payload.event} on ${payload.contract.slice(0, 10)}...`;

  const body = [
    `Event: ${payload.event}`,
    `Contract: ${payload.contract}`,
    `Block: ${payload.blockNumber}`,
    `TX: ${payload.transactionHash}`,
    ``,
    `Args:`,
    JSON.stringify(payload.args, null, 2),
  ].join('\n');

  await axios.post(
    'https://api.sendgrid.com/v3/mail/send',
    {
      personalizations: [{ to: [{ email: to }] }],
      from: { email: 'alerts@confluxkit.dev', name: 'ConfluxKit Relay' },
      subject,
      content: [{ type: 'text/plain', value: body }],
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    }
  );
}
