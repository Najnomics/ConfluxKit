import { Destination, EventPayload, DeliveryResult } from '../types';
import { sendTelegram } from './telegram';
import { sendDiscord } from './discord';
import { sendSlack } from './slack';
import { sendWebhook } from './webhook';
import { sendEmail } from './email';

/**
 * Route an event payload to the correct destination handler.
 *
 * Returns a DeliveryResult indicating success or failure.  The caller
 * (ConfluxRelay) is responsible for retry logic.
 */
export async function deliverEvent(
  payload: EventPayload,
  destination: Destination,
  attempt: number = 1,
): Promise<DeliveryResult> {
  try {
    switch (destination.type) {
      case 'telegram':
        await sendTelegram(payload, destination);
        break;
      case 'discord':
        await sendDiscord(payload, destination);
        break;
      case 'slack':
        await sendSlack(payload, destination);
        break;
      case 'webhook':
        await sendWebhook(payload, destination);
        break;
      case 'email':
        await sendEmail(payload, destination);
        break;
      default:
        throw new Error(`Unknown destination type: ${(destination as any).type}`);
    }

    return { destination, success: true, attempts: attempt };
  } catch (err: any) {
    return {
      destination,
      success: false,
      error: err.message ?? String(err),
      attempts: attempt,
    };
  }
}
