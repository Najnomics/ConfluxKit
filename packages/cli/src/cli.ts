#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import { generateProject, ProjectOptions, TemplateType, Feature } from './generator';

const BANNER = [
  '',
  chalk.cyan('   ____                  __ _          _  ___ _   '),
  chalk.cyan('  / ___|___  _ __  / _| (_)_  ___ __| |/ (_) |_ '),
  chalk.cyan(' | |   / _ \\| \'_ \\|  _|| | | | \\ \\/ /| \' / | __|'),
  chalk.cyan(' | |__| (_) | | | | |  | | |_| |>  < |   <| | |_ '),
  chalk.cyan('  \\____\\___/|_| |_|_|  |_|\\__,_/_/\\_\\|_|\\_\\_|\\__|'),
  chalk.gray('  Scaffold a Conflux eSpace project in minutes'),
  '',
].join('\n');

const VALID_TEMPLATES: TemplateType[] = ['hardhat', 'foundry', 'fullstack', 'ai-agent'];
const VALID_FEATURES: Feature[] = [
  'gas-sponsorship',
  'dforce',
  'shui',
  'axcnh',
  'usdt0',
  'webhook',
  'mcp',
];

async function promptForOptions(): Promise<{ template: TemplateType; features: Feature[] }> {
  const answers = await inquirer.prompt([
    {
      type: 'list',
      name: 'template',
      message: 'Which project template would you like?',
      choices: [
        { name: 'Hardhat — Solidity contracts with Hardhat toolchain', value: 'hardhat' },
        { name: 'Foundry — Solidity contracts with Foundry toolchain', value: 'foundry' },
        { name: 'Full-Stack — Next.js + Hardhat + wagmi/viem', value: 'fullstack' },
        { name: 'AI Agent — Eliza framework + Conflux actions', value: 'ai-agent' },
      ],
    },
    {
      type: 'checkbox',
      name: 'features',
      message: 'Select additional features:',
      choices: [
        { name: 'Gas Sponsorship — ConfluxSponsor integration', value: 'gas-sponsorship' },
        { name: 'dForce — Lending/borrowing protocol stubs', value: 'dforce' },
        { name: 'SHUI — SHUI DEX integration', value: 'shui' },
        { name: 'axcNH — axcNH bridged asset support', value: 'axcnh' },
        { name: 'USDT0 — Omnichain USDT support', value: 'usdt0' },
        { name: 'Webhook — ConfluxKit webhook relay config', value: 'webhook' },
        { name: 'MCP — Cursor MCP server config', value: 'mcp' },
      ],
    },
  ]);

  return answers;
}

async function main(): Promise<void> {
  console.log(BANNER);

  const program = new Command();

  program
    .name('create-conflux-app')
    .description('Scaffold a complete Conflux eSpace project')
    .version('1.0.0')
    .argument('<project-name>', 'Name of the project to create')
    .option(
      '-t, --template <template>',
      `Project template (${VALID_TEMPLATES.join(', ')})`,
    )
    .option(
      '-f, --features <features>',
      `Comma-separated features (${VALID_FEATURES.join(', ')})`,
    )
    .option('-y, --yes', 'Skip prompts and use defaults', false)
    .option('--no-install', 'Skip npm install after scaffolding')
    .action(async (projectName: string, opts: Record<string, unknown>) => {
      let template: TemplateType;
      let features: Feature[];

      if (opts.yes) {
        template = (opts.template as TemplateType) || 'hardhat';
        features = opts.features
          ? (opts.features as string).split(',').map((f) => f.trim() as Feature)
          : [];
      } else if (opts.template) {
        template = opts.template as TemplateType;
        features = opts.features
          ? (opts.features as string).split(',').map((f) => f.trim() as Feature)
          : [];
      } else {
        const answers = await promptForOptions();
        template = answers.template;
        features = answers.features;
      }

      // Validate template
      if (!VALID_TEMPLATES.includes(template)) {
        console.error(
          chalk.red(`\nInvalid template "${template}". Choose from: ${VALID_TEMPLATES.join(', ')}`),
        );
        process.exit(1);
      }

      // Validate features
      for (const f of features) {
        if (!VALID_FEATURES.includes(f)) {
          console.error(
            chalk.red(`\nInvalid feature "${f}". Choose from: ${VALID_FEATURES.join(', ')}`),
          );
          process.exit(1);
        }
      }

      const options: ProjectOptions = {
        projectName,
        template,
        features,
        skipInstall: opts.install === false,
      };

      await generateProject(options);
    });

  await program.parseAsync(process.argv);
}

main().catch((err) => {
  console.error(chalk.red('\nError:'), err.message);
  process.exit(1);
});
