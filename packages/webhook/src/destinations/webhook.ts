import axios from 'axios';
import { Destination, EventPayload } from '../types';

/**
 * POST the raw event payload as JSON to a generic HTTP endpoint.
 */
export async function sendWebhook(
  payload: EventPayload,
  config: Destination,
): Promise<void> {
  const url = config.url;
  if (!url) {
    throw new Error('Webhook: url is required');
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'User-Agent': 'ConfluxKit-Webhook-Relay/1.0',
    ...(config.headers || {}),
  };

  await axios.post(url, payload, { headers, timeout: 10_000 });
}
