#!/usr/bin/env node

import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import { loadConfig } from './config';
import { ConfluxRelay } from './relay';

const SAMPLE_CONFIG = {
  network: 'mainnet',
  subscriptions: [
    {
      name: 'USDT Transfers',
      contract: '0xfe97E85d13ABD9c1c33384E796F10B73905637cE',
      event: 'Transfer',
      abi: 'ERC20:Transfer',
      destinations: [
        {
          type: 'telegram',
          chatId: '',
          botToken: '',
          message:
            'Transfer: {{args.from}} -> {{args.to}} amount {{args.value}}',
        },
      ],
    },
    {
      name: 'My Contract Events',
      contract: '0x0000000000000000000000000000000000000000',
      event: 'MyEvent',
      abi: 'event MyEvent(address indexed user, uint256 amount)',
      destinations: [
        {
          type: 'webhook',
          url: 'https://example.com/hooks/conflux',
          headers: { Authorization: 'Bearer YOUR_TOKEN' },
        },
        {
          type: 'discord',
          webhookUrl: 'https://discord.com/api/webhooks/YOUR_WEBHOOK_ID/YOUR_WEBHOOK_TOKEN',
        },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

const program = new Command();

program
  .name('conflux-relay')
  .description(
    'Zero-infrastructure webhook relay for Conflux eSpace on-chain events',
  )
  .version('1.0.0');

// --- start ----------------------------------------------------------------

program
  .command('start')
  .description('Start the event relay')
  .option('-c, --config <path>', 'Path to conflux-hooks.json')
  .option(
    '-n, --network <network>',
    'Override network (mainnet | testnet)',
  )
  .action(async (opts) => {
    try {
      const config = loadConfig(opts.config);

      if (opts.network) {
        if (!['mainnet', 'testnet'].includes(opts.network)) {
          console.error(`Invalid network: ${opts.network}`);
          process.exit(1);
        }
        config.network = opts.network;
      }

      printBanner(config);

      const relay = new ConfluxRelay(config);

      // Graceful shutdown
      const shutdown = async () => {
        console.log('\nShutting down...');
        await relay.stop();
        process.exit(0);
      };
      process.on('SIGINT', shutdown);
      process.on('SIGTERM', shutdown);

      relay.on('event', (payload) => {
        // Already logged by relay engine
      });

      relay.on('delivery:failed', ({ payload, destination, error }) => {
        console.error(
          `[DELIVERY FAILED] ${payload.subscription} -> ${destination.type}: ${error}`,
        );
      });

      await relay.start();
    } catch (err: any) {
      console.error(`Error: ${err.message}`);
      process.exit(1);
    }
  });

// --- init -----------------------------------------------------------------

program
  .command('init')
  .description('Create a sample conflux-hooks.json in the current directory')
  .action(() => {
    const outPath = path.resolve(process.cwd(), 'conflux-hooks.json');

    if (fs.existsSync(outPath)) {
      console.error(`File already exists: ${outPath}`);
      console.error('Remove it first or edit it directly.');
      process.exit(1);
    }

    fs.writeFileSync(outPath, JSON.stringify(SAMPLE_CONFIG, null, 2) + '\n');
    console.log(`Created ${outPath}`);
    console.log('Edit the file with your contract addresses and destination credentials,');
    console.log('then run: conflux-relay start');
  });

// --- parse ----------------------------------------------------------------

program.parse();

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function printBanner(config: any): void {
  console.log('');
  console.log('  ConfluxKit Webhook Relay');
  console.log('  =======================');
  console.log(`  Network : ${config.network}`);
  console.log(`  RPC     : ${config.rpc || '(default)'}`);
  console.log(`  Subs    : ${config.subscriptions.length}`);
  console.log('');

  for (const sub of config.subscriptions) {
    const dests = sub.destinations
      .map((d: any) => d.type)
      .join(', ');
    console.log(`  [${sub.name}] ${sub.event} -> ${dests}`);
  }
  console.log('');
}
