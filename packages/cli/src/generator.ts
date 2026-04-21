import path from 'path';
import fs from 'fs-extra';
import chalk from 'chalk';

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */
export type TemplateType = 'hardhat' | 'foundry' | 'fullstack' | 'ai-agent';

export type Feature =
  | 'gas-sponsorship'
  | 'dforce'
  | 'shui'
  | 'axcnh'
  | 'usdt0'
  | 'webhook'
  | 'mcp';

export interface ProjectOptions {
  projectName: string;
  template: TemplateType;
  features: Feature[];
  skipInstall?: boolean;
}

/* ------------------------------------------------------------------ */
/*  Template imports                                                  */
/* ------------------------------------------------------------------ */
import * as hardhatTemplate from './templates/hardhat';
import * as foundryTemplate from './templates/foundry';
import * as fullstackTemplate from './templates/fullstack';
import * as aiAgentTemplate from './templates/ai-agent';
import * as shared from './templates/shared';

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */
function step(msg: string): void {
  console.log(chalk.cyan('  >') + ' ' + msg);
}

function success(msg: string): void {
  console.log(chalk.green('  +') + ' ' + chalk.green(msg));
}

async function writeFile(projectDir: string, filePath: string, content: string): Promise<void> {
  const fullPath = path.join(projectDir, filePath);
  await fs.ensureDir(path.dirname(fullPath));
  await fs.writeFile(fullPath, content, 'utf-8');
}

/* ------------------------------------------------------------------ */
/*  Template generators                                               */
/* ------------------------------------------------------------------ */
async function generateHardhat(dir: string, name: string, features: Feature[]): Promise<void> {
  step('Generating Hardhat project...');

  await writeFile(dir, 'package.json', hardhatTemplate.getPackageJson(name, features));
  await writeFile(dir, 'hardhat.config.ts', hardhatTemplate.getHardhatConfig());
  await writeFile(dir, 'contracts/SponsorManager.sol', hardhatTemplate.getExampleContract());
  await writeFile(dir, 'scripts/deploy.ts', hardhatTemplate.getDeployScript());
  await writeFile(dir, 'test/SponsorManager.test.ts', hardhatTemplate.getTestFile());

  success('Hardhat config + contracts + deploy script + tests');
}

async function generateFoundry(dir: string, _name: string, _features: Feature[]): Promise<void> {
  step('Generating Foundry project...');

  await writeFile(dir, 'foundry.toml', foundryTemplate.getFoundryToml());
  await writeFile(dir, 'src/SponsorManager.sol', foundryTemplate.getContract());
  await writeFile(dir, 'script/Deploy.s.sol', foundryTemplate.getDeployScript());
  await writeFile(dir, 'test/SponsorManager.t.sol', foundryTemplate.getTestFile());

  success('Foundry config + contracts + deploy script + tests');
}

async function generateFullstack(dir: string, name: string, features: Feature[]): Promise<void> {
  step('Generating full-stack project...');

  // Root config
  await writeFile(dir, 'package.json', fullstackTemplate.getPackageJson(name, features));
  await writeFile(dir, 'next.config.js', fullstackTemplate.getNextConfig());
  await writeFile(dir, 'wagmi.config.ts', fullstackTemplate.getWagmiConfig());

  // Hardhat contracts
  await writeFile(dir, 'hardhat.config.ts', fullstackTemplate.getHardhatConfig());
  await writeFile(dir, 'contracts/SponsorManager.sol', hardhatTemplate.getExampleContract());
  await writeFile(dir, 'scripts/deploy.ts', hardhatTemplate.getDeployScript());
  await writeFile(dir, 'test/SponsorManager.test.ts', hardhatTemplate.getTestFile());

  // Next.js app
  await writeFile(dir, 'app/layout.tsx', fullstackTemplate.getLayout());
  await writeFile(dir, 'app/providers.tsx', fullstackTemplate.getProviders());
  await writeFile(dir, 'app/page.tsx', fullstackTemplate.getPage());

  success('Next.js app + Hardhat contracts + wagmi config');
}

async function generateAiAgent(dir: string, name: string, features: Feature[]): Promise<void> {
  step('Generating AI agent project...');

  await writeFile(dir, 'package.json', aiAgentTemplate.getPackageJson(name, features));
  await writeFile(dir, 'tsconfig.json', aiAgentTemplate.getTsConfig());
  await writeFile(dir, 'src/index.ts', aiAgentTemplate.getAgentEntry());
  await writeFile(dir, 'src/agent.ts', aiAgentTemplate.getAgentConfig());
  await writeFile(dir, 'src/actions/conflux.ts', aiAgentTemplate.getActions());

  if (features.includes('dforce') || features.includes('shui')) {
    await writeFile(dir, 'src/actions/defi.ts', aiAgentTemplate.getDefiStubs(features));
  }

  success('AI agent entry + actions + DeFi stubs');
}

/* ------------------------------------------------------------------ */
/*  Feature generators                                                */
/* ------------------------------------------------------------------ */
async function generateFeatures(dir: string, features: Feature[]): Promise<void> {
  if (features.includes('webhook')) {
    step('Adding webhook config...');
    await writeFile(dir, 'conflux-hooks.json', shared.getWebhookConfig());
    success('conflux-hooks.json');
  }

  if (features.includes('mcp')) {
    step('Adding MCP config...');
    await writeFile(dir, '.cursor/mcp.json', shared.getMcpConfig());
    success('.cursor/mcp.json');
  }
}

/* ------------------------------------------------------------------ */
/*  Main generator                                                    */
/* ------------------------------------------------------------------ */
export async function generateProject(options: ProjectOptions): Promise<void> {
  const { projectName, template, features, skipInstall } = options;
  const projectDir = path.resolve(process.cwd(), projectName);

  console.log('');
  console.log(chalk.bold(`Creating ${chalk.cyan(projectName)} with ${chalk.yellow(template)} template...`));
  console.log('');

  // 1. Create project directory
  if (await fs.pathExists(projectDir)) {
    throw new Error(`Directory "${projectName}" already exists. Choose a different name.`);
  }
  await fs.ensureDir(projectDir);
  step('Created project directory');

  // 2. Generate template files
  switch (template) {
    case 'hardhat':
      await generateHardhat(projectDir, projectName, features);
      break;
    case 'foundry':
      await generateFoundry(projectDir, projectName, features);
      break;
    case 'fullstack':
      await generateFullstack(projectDir, projectName, features);
      break;
    case 'ai-agent':
      await generateAiAgent(projectDir, projectName, features);
      break;
  }

  // 3. Generate shared files
  step('Writing shared config files...');
  await writeFile(projectDir, '.env.example', shared.getEnvExample());
  await writeFile(projectDir, '.gitignore', shared.getGitignore());
  await writeFile(projectDir, 'README.md', shared.getReadme(projectName, template, features));
  success('.env.example + .gitignore + README.md');

  // 4. Generate feature-specific files
  if (features.length > 0) {
    await generateFeatures(projectDir, features);
  }

  // 5. Install dependencies
  if (!skipInstall && template !== 'foundry') {
    step('Installing dependencies...');
    const { execSync } = require('child_process');
    try {
      execSync('npm install', { cwd: projectDir, stdio: 'pipe' });
      success('Dependencies installed');
    } catch {
      console.log(chalk.yellow('  ! Could not install dependencies. Run `npm install` manually.'));
    }
  }

  // 6. Done!
  console.log('');
  console.log(chalk.green.bold('  Done!') + ' Your Conflux eSpace project is ready.');
  console.log('');
  console.log(chalk.gray('  Next steps:'));
  console.log('');
  console.log(`    ${chalk.cyan('cd')} ${projectName}`);
  if (skipInstall && template !== 'foundry') {
    console.log(`    ${chalk.cyan('npm install')}`);
  }
  if (template === 'foundry') {
    console.log(`    ${chalk.cyan('forge install')}`);
  }
  console.log(`    ${chalk.cyan('cp')} .env.example .env`);
  console.log(`    ${chalk.gray('# Edit .env with your private key')}`);

  switch (template) {
    case 'hardhat':
      console.log(`    ${chalk.cyan('npx hardhat compile')}`);
      console.log(`    ${chalk.cyan('npx hardhat test')}`);
      break;
    case 'foundry':
      console.log(`    ${chalk.cyan('forge build')}`);
      console.log(`    ${chalk.cyan('forge test')}`);
      break;
    case 'fullstack':
      console.log(`    ${chalk.cyan('npm run compile')}`);
      console.log(`    ${chalk.cyan('npm run dev')}`);
      break;
    case 'ai-agent':
      console.log(`    ${chalk.cyan('npm run start')}`);
      break;
  }

  console.log('');
}
