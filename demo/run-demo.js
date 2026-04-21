#!/usr/bin/env node
// ConfluxKit Interactive Terminal Demo
// Zero dependencies beyond the already-built packages in ../packages/dist/
// Run: node demo/run-demo.js [--sdk] [--mcp] [--webhook] [--scaffold]

const path = require('path');
const fs = require('fs');

// ---------------------------------------------------------------------------
// ANSI color helpers (zero dependencies)
// ---------------------------------------------------------------------------
const RESET = '\x1b[0m';
const BOLD = '\x1b[1m';
const DIM = '\x1b[2m';
const CYAN = '\x1b[36m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const MAGENTA = '\x1b[35m';
const WHITE = '\x1b[37m';
const BG_BLUE = '\x1b[44m';
const BG_MAGENTA = '\x1b[45m';

function banner(text) {
  const line = '='.repeat(60);
  console.log('');
  console.log(`${BOLD}${MAGENTA}${line}${RESET}`);
  console.log(`${BOLD}${MAGENTA}  ${text}${RESET}`);
  console.log(`${BOLD}${MAGENTA}${line}${RESET}`);
  console.log('');
}

function section(text) {
  console.log('');
  console.log(`${BOLD}${CYAN}--- ${text} ${'─'.repeat(Math.max(0, 50 - text.length))}${RESET}`);
  console.log('');
}

function info(text) {
  console.log(`  ${CYAN}i${RESET} ${text}`);
}

function success(text) {
  console.log(`  ${GREEN}✓${RESET} ${GREEN}${text}${RESET}`);
}

function warn(text) {
  console.log(`  ${YELLOW}!${RESET} ${YELLOW}${text}${RESET}`);
}

function code(text) {
  console.log(`  ${DIM}${text}${RESET}`);
}

function result(label, value) {
  console.log(`  ${WHITE}${BOLD}${label}:${RESET} ${CYAN}${value}${RESET}`);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ---------------------------------------------------------------------------
// CLI flag parsing
// ---------------------------------------------------------------------------
const args = process.argv.slice(2);
const runAll = args.length === 0;
const runSdk = runAll || args.includes('--sdk');
const runMcp = runAll || args.includes('--mcp');
const runWebhook = runAll || args.includes('--webhook');
const runScaffold = runAll || args.includes('--scaffold');

// ---------------------------------------------------------------------------
// Resolve package paths
// ---------------------------------------------------------------------------
const ROOT = path.resolve(__dirname, '..');
const SDK_PATH = path.join(ROOT, 'packages/sdk/dist/index.js');
const MCP_TOOLS_PATH = path.join(ROOT, 'packages/mcp/dist/tools/index.js');
const WEBHOOK_PATH = path.join(ROOT, 'packages/webhook/dist/index.js');
const CLI_PATH = path.join(ROOT, 'packages/cli/dist/index.js');

// ---------------------------------------------------------------------------
// Section 1: SDK Demo
// ---------------------------------------------------------------------------
async function demoSdk() {
  banner('ConfluxKit SDK  —  @confluxkit/sdk');

  const sdk = require(SDK_PATH);

  await sleep(300);
  info('Importing SDK constants, chains, and ABIs...');
  await sleep(200);

  section('Chain Configuration');

  result('Mainnet Chain ID', sdk.CHAIN_ID_MAINNET);
  await sleep(150);
  result('Testnet Chain ID', sdk.CHAIN_ID_TESTNET);
  await sleep(150);
  result('Mainnet RPC', sdk.RPC_URL_MAINNET);
  await sleep(150);
  result('Testnet RPC', sdk.RPC_URL_TESTNET);
  await sleep(200);

  console.log('');
  info('Chain definition (viem/wagmi compatible):');
  code(`  confluxESpaceTestnet = {`);
  code(`    id: ${sdk.confluxESpaceTestnet.id},`);
  code(`    name: "${sdk.confluxESpaceTestnet.name}",`);
  code(`    nativeCurrency: { symbol: "CFX", decimals: 18 },`);
  code(`    explorer: "${sdk.confluxESpaceTestnet.blockExplorers.default.url}"`);
  code(`  }`);
  await sleep(300);

  section('Built-in Contracts');

  result('SponsorWhitelistControl', sdk.SPONSOR_WHITELIST_CONTROL);
  await sleep(150);
  result('Staking Contract', sdk.STAKING_CONTRACT);
  await sleep(300);

  section('Protocol Address Lookup');

  const protocols = ['dForceUnitroller', 'pyth', 'usdt0', 'axCNH', 'shuiStaking'];
  for (const proto of protocols) {
    const addr = sdk.getContractAddress(proto, 'mainnet');
    result(`${proto} (mainnet)`, addr || '(not deployed)');
    await sleep(150);
  }
  await sleep(200);

  section('Pyth Price Feed IDs');

  for (const [key, val] of Object.entries(sdk.PYTH_FEED_IDS)) {
    result(key, val.slice(0, 20) + '...' + val.slice(-8));
    await sleep(150);
  }
  await sleep(200);

  section('ABI Registry');

  const abiNames = ['SponsorWhitelistControlABI', 'StakingABI', 'ERC20ABI', 'DForceUnitrollerABI', 'SHUIStakingABI'];
  for (const name of abiNames) {
    const abi = sdk[name];
    if (abi) {
      const fnCount = abi.filter(item => item.type === 'function').length;
      const evCount = abi.filter(item => item.type === 'event').length;
      result(name, `${fnCount} functions, ${evCount} events`);
    }
    await sleep(100);
  }
  await sleep(200);

  section('Live Testnet Query');

  info('Connecting to Conflux eSpace Testnet...');
  await sleep(300);

  try {
    const response = await fetch(sdk.RPC_URL_TESTNET, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0', id: 1, method: 'eth_blockNumber', params: []
      })
    });
    const data = await response.json();
    const blockNum = parseInt(data.result, 16);
    success(`Connected! Latest block: #${blockNum.toLocaleString()}`);
  } catch (err) {
    warn(`Network unavailable (offline mode): ${err.message}`);
  }
  await sleep(200);

  try {
    const response = await fetch(sdk.RPC_URL_TESTNET, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0', id: 2, method: 'eth_getBalance',
        params: ['0x0000000000000000000000000000000000000000', 'latest']
      })
    });
    const data = await response.json();
    const balanceWei = BigInt(data.result);
    const balanceCfx = Number(balanceWei) / 1e18;
    result('Zero-address CFX balance', `${balanceCfx.toFixed(4)} CFX`);
  } catch (err) {
    warn(`Balance query failed: ${err.message}`);
  }
  await sleep(200);

  try {
    // Query SponsorWhitelistControl - getSponsorForGas on itself
    const callData = '0x' + 'b346567d' + '000000000000000000000000' + sdk.SPONSOR_WHITELIST_CONTROL.slice(2);
    const response = await fetch(sdk.RPC_URL_TESTNET, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0', id: 3, method: 'eth_call',
        params: [{ to: sdk.SPONSOR_WHITELIST_CONTROL, data: callData }, 'latest']
      })
    });
    const data = await response.json();
    if (data.result && data.result !== '0x') {
      const sponsor = '0x' + data.result.slice(26, 66);
      result('Gas sponsor for SponsorWhitelistControl', sponsor === '0x0000000000000000000000000000000000000000' ? '(no sponsor set)' : sponsor);
    } else {
      info('getSponsorForGas returned empty (expected for built-in contract)');
    }
  } catch (err) {
    warn(`Sponsor query: ${err.message}`);
  }

  await sleep(200);
  section('Client Classes Available');
  const clients = ['SponsorManagerClient', 'DForceClient', 'SHUIClient', 'TokenClient'];
  for (const c of clients) {
    result(c, sdk[c] ? 'exported' : 'N/A');
    await sleep(100);
  }

  success('SDK demo complete!');
}

// ---------------------------------------------------------------------------
// Section 2: MCP Tools Demo
// ---------------------------------------------------------------------------
async function demoMcp() {
  banner('ConfluxKit MCP Server  —  @confluxkit/mcp');

  const tools = require(MCP_TOOLS_PATH);

  await sleep(300);
  info('MCP tools provide AI-native access to the Conflux ecosystem.');
  info('8 tools available for any MCP-compatible client (Claude, Cursor, etc.)');
  await sleep(300);

  section('Tool 1: get_contract_address');

  const addr1 = tools.getContractAddress({ name: 'SponsorWhitelistControl', network: 'mainnet' });
  code(`  getContractAddress({ name: "SponsorWhitelistControl", network: "mainnet" })`);
  await sleep(200);
  if (addr1.found) {
    result('Result', `${addr1.name} => ${addr1.address}`);
  }
  await sleep(300);

  const addr2 = tools.getContractAddress({ name: 'Pyth', network: 'mainnet' });
  code(`  getContractAddress({ name: "Pyth", network: "mainnet" })`);
  await sleep(200);
  if (addr2.found) {
    result('Result', `${addr2.name} => ${addr2.address}`);
  } else {
    info(`Available contracts: ${(addr2.availableContracts || []).slice(0, 5).join(', ')}...`);
  }
  await sleep(300);

  section('Tool 2: get_contract_abi');

  const abi1 = tools.getContractAbi({ name: 'SponsorWhitelistControl' });
  code(`  getContractAbi({ name: "SponsorWhitelistControl" })`);
  await sleep(200);
  if (abi1.found) {
    const fns = abi1.abi.filter(i => i.type === 'function').slice(0, 4);
    result('Found', `${abi1.abi.length} ABI entries`);
    for (const fn of fns) {
      code(`    function ${fn.name}(${(fn.inputs || []).map(i => i.type).join(', ')})`);
    }
  }
  await sleep(300);

  section('Tool 3: get_gas_sponsorship_setup');

  const sponsorSetup = tools.getGasSponsorshipSetup({
    contractAddress: '0x1234567890abcdef1234567890abcdef12345678',
    network: 'testnet',
    gasFundCfx: '10',
    collateralFundCfx: '20'
  });
  code(`  getGasSponsorshipSetup({ contractAddress: "0x1234...", network: "testnet" })`);
  await sleep(200);
  result('Network', sponsorSetup.network);
  result('Sponsor Contract', sponsorSetup.sponsorAddress);
  info('Generated script (first 8 lines):');
  const scriptLines = sponsorSetup.script.split('\n').slice(0, 8);
  for (const line of scriptLines) {
    code(`    ${line}`);
  }
  code(`    ...`);
  await sleep(300);

  section('Tool 4: get_pyth_feed_id');

  const feed1 = tools.getPythFeedId({ pair: 'CFX/USD' });
  code(`  getPythFeedId({ pair: "CFX/USD" })`);
  await sleep(200);
  if (feed1.found) {
    result('Pair', feed1.pair);
    result('Feed ID', feed1.feed.id ? feed1.feed.id.slice(0, 30) + '...' : JSON.stringify(feed1.feed).slice(0, 50) + '...');
  }
  await sleep(300);

  section('Tool 5: explain_pattern');

  const pattern = tools.explainPattern({ pattern: 'gas_sponsorship' });
  code(`  explainPattern({ pattern: "gas_sponsorship" })`);
  await sleep(200);
  if (pattern.found) {
    result('Pattern', pattern.pattern);
    const infoText = typeof pattern.info === 'string' ? pattern.info : JSON.stringify(pattern.info);
    info(`Explanation: ${infoText.slice(0, 120)}...`);
  } else {
    info(`Available patterns: ${(pattern.availablePatterns || []).join(', ')}`);
  }
  await sleep(300);

  section('Tool 6: scaffold_project');

  const scaffold = tools.scaffoldProject({ template: 'hardhat' });
  code(`  scaffoldProject({ template: "hardhat" })`);
  await sleep(200);
  if (scaffold.found) {
    result('Template', 'hardhat');
    const tpl = scaffold.template;
    if (tpl.files) {
      info('Generated files:');
      for (const f of Object.keys(tpl.files).slice(0, 6)) {
        code(`    ${f}`);
      }
    } else {
      info(`Template data: ${JSON.stringify(tpl).slice(0, 100)}...`);
    }
  } else {
    info(`Available templates: ${(scaffold.availableTemplates || []).join(', ')}`);
  }
  await sleep(300);

  section('Tool 7: get_deploy_script');

  const deploy = tools.getDeployScript({ contractType: 'SponsorManager', network: 'testnet' });
  code(`  getDeployScript({ contractType: "SponsorManager", network: "testnet" })`);
  await sleep(200);
  if (deploy.found) {
    result('Contract', deploy.contractType);
    result('Network', deploy.network);
    info('Deploy script (first 6 lines):');
    const deployLines = deploy.script.split('\n').slice(0, 6);
    for (const line of deployLines) {
      code(`    ${line}`);
    }
  } else {
    info(`Available types: ${(deploy.availableTypes || []).join(', ')}`);
  }
  await sleep(300);

  section('Tool 8: get_staking_apy');

  const staking = tools.getStakingApy({ network: 'mainnet' });
  code(`  getStakingApy({ network: "mainnet" })`);
  await sleep(200);
  result('Staking Contract', staking.stakingContractAddress);
  result('Estimated APY', staking.estimatedApy);
  info(staking.description.split('\n')[0]);

  await sleep(200);
  success('MCP tools demo complete!');
}

// ---------------------------------------------------------------------------
// Section 3: Webhook Relay Demo
// ---------------------------------------------------------------------------
async function demoWebhook() {
  banner('ConfluxKit Webhook Relay  —  @confluxkit/webhook');

  await sleep(300);
  info('The webhook relay subscribes to on-chain events and delivers');
  info('them to Telegram, Discord, Slack, or any HTTP endpoint.');
  await sleep(300);

  section('Sample Configuration (conflux-hooks.json)');

  const sampleConfig = {
    network: "testnet",
    subscriptions: [
      {
        name: "SponsorUpdated",
        contract: "0x0888000000000000000000000000000000000001",
        event: "SponsorUpdated",
        abi: "SponsorWhitelistControl",
        destinations: [
          { type: "telegram", chatId: "$TELEGRAM_CHAT_ID", botToken: "$TELEGRAM_BOT_TOKEN" },
          { type: "discord", webhookUrl: "https://discord.com/api/webhooks/..." }
        ]
      },
      {
        name: "LargeTransfer",
        contract: "0xfe97E85d13ABD9c1c33384E796F10B73905637cE",
        event: "Transfer",
        abi: "ERC20",
        filter: { value: { $gte: "1000000000000000000000" } },
        destinations: [
          { type: "webhook", url: "https://your-api.com/alerts" }
        ]
      }
    ]
  };

  const configStr = JSON.stringify(sampleConfig, null, 2);
  for (const line of configStr.split('\n')) {
    code(`  ${line}`);
  }
  await sleep(400);

  section('Event Payload Format');

  info('When an on-chain event matches, the relay emits:');
  console.log('');
  const samplePayload = {
    subscription: "SponsorUpdated",
    network: "testnet",
    blockNumber: 12345678,
    transactionHash: "0xabc...def",
    event: {
      name: "SponsorUpdated",
      args: {
        contractAddr: "0x1234...5678",
        sponsor: "0xabcd...ef01",
        amount: "5000000000000000000"
      }
    },
    timestamp: "2026-04-20T10:30:00Z"
  };
  for (const line of JSON.stringify(samplePayload, null, 2).split('\n')) {
    code(`  ${line}`);
  }
  await sleep(400);

  section('Destination Delivery Formats');

  info('Telegram message:');
  code('  [SponsorUpdated] New sponsor on testnet');
  code('  Contract: 0x1234...5678');
  code('  Sponsor: 0xabcd...ef01');
  code('  Amount: 5.0 CFX');
  code('  TX: https://evmtestnet.confluxscan.io/tx/0xabc...def');
  console.log('');

  await sleep(200);
  info('Discord embed:');
  code('  Title: "SponsorUpdated Event"');
  code('  Color: #00D4AA (Conflux teal)');
  code('  Fields: Contract, Sponsor, Amount, Block, TX Link');
  await sleep(200);

  section('Exported API');

  const webhook = require(WEBHOOK_PATH);
  const exports = Object.keys(webhook);
  info('Package exports:');
  for (const exp of exports) {
    result(exp, typeof webhook[exp] === 'function' ? 'function' : typeof webhook[exp]);
  }
  await sleep(200);

  info('Usage:');
  code('  const { ConfluxRelay, loadConfig } = require("@confluxkit/webhook");');
  code('  const config = loadConfig("./conflux-hooks.json");');
  code('  const relay = new ConfluxRelay(config);');
  code('  relay.on("event", (payload) => console.log(payload));');
  code('  await relay.start();');

  await sleep(200);
  success('Webhook relay demo complete!');
}

// ---------------------------------------------------------------------------
// Section 4: CLI Scaffold Demo
// ---------------------------------------------------------------------------
async function demoScaffold() {
  banner('ConfluxKit CLI  —  create-conflux-app');

  await sleep(300);
  info('The CLI generates production-ready Conflux eSpace projects.');
  info('Templates: hardhat, foundry, fullstack (Next.js), ai-agent');
  await sleep(300);

  section('Project Generation');

  const tmpDir = path.join(require('os').tmpdir(), 'confluxkit-demo-project-' + Date.now());

  info(`Generating hardhat project in temp dir...`);
  code(`  create-conflux-app my-dapp --template hardhat --features gas-sponsorship,mcp`);
  await sleep(300);

  try {
    const { generateProject } = require(CLI_PATH);
    await generateProject({
      projectName: tmpDir,
      template: 'hardhat',
      features: ['gas-sponsorship', 'mcp'],
      skipInstall: true
    });

    await sleep(300);
    section('Generated File Tree');

    // List files recursively
    function listFiles(dir, prefix = '') {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      const results = [];
      for (const entry of entries) {
        if (entry.name === 'node_modules') continue;
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          results.push(`${prefix}${entry.name}/`);
          results.push(...listFiles(fullPath, prefix + '  '));
        } else {
          results.push(`${prefix}${entry.name}`);
        }
      }
      return results;
    }

    const files = listFiles(tmpDir);
    for (const f of files) {
      code(`  ${f}`);
    }
    await sleep(300);

    section('Key Generated Files');

    // Show hardhat.config.ts if it exists
    const hardhatConfig = path.join(tmpDir, 'hardhat.config.ts');
    if (fs.existsSync(hardhatConfig)) {
      info('hardhat.config.ts:');
      const content = fs.readFileSync(hardhatConfig, 'utf-8');
      for (const line of content.split('\n').slice(0, 15)) {
        code(`    ${line}`);
      }
      if (content.split('\n').length > 15) code('    ...');
    }
    await sleep(200);

    // Show .env.example
    const envExample = path.join(tmpDir, '.env.example');
    if (fs.existsSync(envExample)) {
      console.log('');
      info('.env.example:');
      const content = fs.readFileSync(envExample, 'utf-8');
      for (const line of content.split('\n').slice(0, 10)) {
        code(`    ${line}`);
      }
    }
    await sleep(200);

    // Show contract if exists
    const contractPath = path.join(tmpDir, 'contracts/SponsorManager.sol');
    if (fs.existsSync(contractPath)) {
      console.log('');
      info('contracts/SponsorManager.sol (first 20 lines):');
      const content = fs.readFileSync(contractPath, 'utf-8');
      for (const line of content.split('\n').slice(0, 20)) {
        code(`    ${line}`);
      }
      if (content.split('\n').length > 20) code('    ...');
    }

    // Cleanup
    fs.rmSync(tmpDir, { recursive: true, force: true });
    await sleep(200);
    success('Temp project cleaned up.');

  } catch (err) {
    warn(`CLI scaffold demo error: ${err.message}`);
    // Cleanup on error too
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
  }

  success('CLI scaffold demo complete!');
}

// ---------------------------------------------------------------------------
// Final summary
// ---------------------------------------------------------------------------
async function showSummary() {
  banner('ConfluxKit  —  Summary');

  console.log(`  ${BOLD}${WHITE}The complete developer toolkit for Conflux eSpace${RESET}`);
  console.log('');

  const packages = [
    ['@confluxkit/sdk', 'Constants, ABIs, chain configs, client classes', 'Ready'],
    ['@confluxkit/mcp', '8 AI-native tools for Claude/Cursor/IDEs', 'Ready'],
    ['@confluxkit/webhook', 'Event relay to Telegram/Discord/Slack/HTTP', 'Ready'],
    ['@confluxkit/react', 'React hooks + components for Conflux dApps', 'Ready'],
    ['create-conflux-app', '4 templates: hardhat, foundry, fullstack, ai-agent', 'Ready'],
  ];

  console.log(`  ${DIM}${'Package'.padEnd(22)} ${'Description'.padEnd(48)} Status${RESET}`);
  console.log(`  ${DIM}${'─'.repeat(22)} ${'─'.repeat(48)} ${'─'.repeat(6)}${RESET}`);
  for (const [pkg, desc, status] of packages) {
    console.log(`  ${CYAN}${pkg.padEnd(22)}${RESET} ${desc.padEnd(48)} ${GREEN}${status}${RESET}`);
    await sleep(100);
  }

  console.log('');
  console.log(`  ${DIM}─────────────────────────────────────────────────────────${RESET}`);
  console.log('');
  console.log(`  ${BOLD}${MAGENTA}ConfluxKit${RESET} ${DIM}—${RESET} the ${BOLD}scaffold-eth moment${RESET} for Conflux eSpace`);
  console.log('');
  console.log(`  ${DIM}GitHub: github.com/confluxkit${RESET}`);
  console.log(`  ${DIM}Built for Conflux Hackathon 2026${RESET}`);
  console.log('');
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  try {
    if (runSdk) await demoSdk();
    if (runMcp) await demoMcp();
    if (runWebhook) await demoWebhook();
    if (runScaffold) await demoScaffold();
    await showSummary();
  } catch (err) {
    console.error(`\n${YELLOW}Demo error: ${err.message}${RESET}`);
    console.error(err.stack);
    process.exit(1);
  }
}

main();
