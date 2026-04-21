# ConfluxKit

> The complete developer toolkit for Conflux eSpace — MCP server, webhook relay, SDK, and scaffolding in one install.

---

## Overview

ConfluxKit is a full-stack developer toolkit for Conflux eSpace that solves the three biggest friction points for builders: **no MCP server** (Claude Code and AI coding tools have zero awareness of Conflux contracts, addresses, or patterns), **no webhook relay** (on-chain events cannot reach off-chain systems without custom infrastructure), and **no unified scaffold** (every new project re-solves the same Gas Sponsorship, chain config, and protocol integration boilerplate).

ConfluxKit ships four composable layers:

1. **MCP Server** (`@confluxkit/mcp`) — A Model Context Protocol server that gives Claude Code, Cursor, and any MCP-compatible AI tool full awareness of Conflux eSpace: contract ABIs, verified protocol addresses (dForce, SHUI, WallFreeX, AxCNH, USDT0), Gas Sponsorship patterns, and Pyth price feed IDs. Developers describe what they want to build in natural language; the AI generates Conflux-correct code without hallucinating addresses or misusing built-in contracts.

2. **Webhook Relay** (`@confluxkit/webhook`) — A lightweight event relay service that subscribes to Conflux eSpace contract events via RPC and forwards them to any HTTP endpoint, Telegram bot, Discord webhook, or Slack channel. No infrastructure required — run it as a single Node.js process or deploy to Railway in one command. Wire it into SponsorVault for automatic balance alerts, or into any dApp for real-time event notifications.

3. **SDK + React Hooks** (`@confluxkit/sdk`, `@confluxkit/react`) — Typed TypeScript clients for dForce, SHUI Finance, Gas Sponsorship (`SponsorWhitelistControl`), and AxCNH/USDT0 token operations. Six production-ready React hooks: `useGasSponsor`, `useAxCNH`, `useDForce`, `useSFX`, `usePythPrice`, `useConfluxNetwork`.

4. **CLI Scaffold** (`create-conflux-app`) — One command generates a complete Conflux eSpace project: Hardhat/Foundry contracts, Next.js frontend, MCP server config, webhook relay config, and all `.env` variables pre-populated with correct addresses.

ConfluxKit is the `scaffold-eth` moment for Conflux eSpace — and the first developer tool in any Web3 ecosystem to ship native MCP integration.

---

## Hackathon

**Global Hackfest 2026** | 2026-03-23 – 2026-04-20

**Prize Targets:** Main Award ($1,500) + Best Developer Tool ($500)

**Bounty Alignment:** Bounty 04 (MCP Server) + Bounty 05 (Webhook Relay) — ConfluxKit directly implements both bounty inspirations listed by the judges.

---

## Team

- **Nosakhare Jesuorobo** — Lead Developer (GitHub: [@najnomics](https://github.com/najnomics), Discord: najnomics)
- Team Member 2 (GitHub: @username, Discord: username)
- Team Member 3 (GitHub: @username, Discord: username)
- Team Member 4 (GitHub: @username, Discord: username)
- Team Member 5 (GitHub: @username, Discord: username)

---

## Problem Statement

Conflux eSpace is EVM-compatible, powerful, and uniquely featured — but building on it is dramatically harder than building on Ethereum, for four compounding reasons that no existing tool addresses:

**1. AI coding tools are blind to Conflux.** Claude Code, Cursor, GitHub Copilot, and every other AI coding assistant has no knowledge of Conflux eSpace contract addresses, the `SponsorWhitelistControl` built-in at `0x0888000000000000000000000000000000000001`, dForce Unitus interface patterns, or SHUI Finance staking ABIs. Developers asking AI to help them build on Conflux get Ethereum-flavored responses with hallucinated addresses and wrong built-in contract interactions. There is no MCP server for Conflux — so AI tools cannot help effectively, and developers are on their own.

**2. On-chain events cannot reach off-chain systems.** Every Conflux eSpace dApp that needs to react to on-chain events — sponsor balance alerts, liquidation warnings, payment stream completions, oracle price updates — must build its own event subscription infrastructure from scratch. There is no shared webhook relay. The result: most dApps skip event-driven architecture entirely, leaving users without notifications and operators without monitoring.

**3. Gas Sponsorship has no SDK.** Conflux's `SponsorWhitelistControl` built-in is the most powerful user experience primitive in the ecosystem — gasless transactions for end users. But it has no typed interface, no React hooks, no factory pattern, and no documentation that matches what developers actually need to build. Teams that want Gas Sponsorship spend 2–3 days on raw ABI calls. Most teams skip it.

**4. Every project rebuilds the same scaffold.** Correct chain configuration for Conflux eSpace testnet and mainnet, the right RPC URLs, verified protocol addresses, Hardhat/Foundry setup, Wagmi chain objects — every team on Conflux eSpace solves these identically, independently, and often incorrectly. ConfluxBox won $500 in SummerHackfest 2025 by building a real-time dev dashboard. ConfluxKit goes further: it eliminates the entire scaffold problem and adds AI-native tooling on top.

---

## Solution

ConfluxKit ships as four packages in a single npm install, addressing each problem with a targeted, composable layer:

**Layer 1 — MCP Server (addresses problem #1).**

The `@confluxkit/mcp` package is a fully compliant Model Context Protocol server exposing Conflux eSpace developer context as AI tool calls. When a developer connects ConfluxKit's MCP server to Claude Code or any MCP-compatible IDE, the AI gains:

- **`get_contract_address(protocol, network)`** — Returns verified addresses for dForce Unitus, SHUI Finance, WallFreeX, AxCNH, USDT0, Gas Sponsorship built-in, Staking built-in. No more hallucinated addresses.
- **`get_contract_abi(contract_name)`** — Returns the full ABI for any ConfluxKit-supported contract. The AI can generate correct `ethers.js` or `viem` call syntax immediately.
- **`get_gas_sponsorship_setup(contract_address)`** — Returns a complete, copy-paste-ready Gas Sponsorship setup script for any contract address. One tool call eliminates 2–3 days of raw ABI work.
- **`get_pyth_feed_id(asset_pair)`** — Returns verified Pyth price feed IDs for AxCNH/CNH, CFX/USD, USDT/USD on Conflux eSpace.
- **`scaffold_conflux_project(project_type, features[])`** — Generates a complete project directory structure as a file tree. The AI scaffolds directly from the tool output.
- **`get_deploy_script(contract_name, network)`** — Returns a Hardhat Ignition or Foundry deployment script pre-configured for Conflux eSpace testnet or mainnet.
- **`explain_conflux_pattern(pattern_name)`** — Returns an explanation and code example for Conflux-specific patterns: Gas Sponsorship, dual-space bridge, Core Space CVM calls, Tree-Graph event ordering.

The MCP server runs as a local process. One line in `.cursor/mcp.json` or `claude_desktop_config.json` activates it for the entire project session.

**Layer 2 — Webhook Relay (addresses problem #2).**

The `@confluxkit/webhook` package is a zero-infrastructure event relay. Configure subscriptions in a `conflux-hooks.json` file:

```json
{
  "subscriptions": [
    {
      "contract": "0xYourContract",
      "event": "SponsorBalanceLow",
      "abi": "SponsorManager",
      "destinations": [
        { "type": "telegram", "chatId": "-1234567" },
        { "type": "webhook", "url": "https://your-api.com/events" },
        { "type": "discord", "webhookUrl": "https://discord.com/api/webhooks/..." }
      ]
    }
  ]
}
```

Run `npx conflux-relay start` and events start flowing. The relay handles Conflux's Tree-Graph block ordering correctly — no phantom events from uncle blocks. In-memory retry queue with exponential backoff on destination failure. Supports Telegram, Discord, Slack, generic HTTP webhook, and email (via SendGrid).

**Layer 3 — SDK + React Hooks (addresses problem #3).**

Typed TypeScript clients and React hooks that make Gas Sponsorship a 5-line integration instead of a 50-line raw ABI nightmare. Every hook uses ethers.js v6 and works with any injected provider (Fluent Wallet, MetaMask) on Conflux eSpace.

**Layer 4 — CLI Scaffold (addresses problem #4).**

`npx create-conflux-app` generates a project with correct chain configs, pre-populated `.env.example` with all verified addresses, MCP server config file, webhook relay config file, and a working Hardhat Ignition deploy script. From zero to running testnet project in under 3 minutes.

---

## Go-to-Market Plan

### Target Users

**Primary — Every developer building in Global Hackfest 2026:**
Every team building on Conflux eSpace in this hackathon faces exactly the problems ConfluxKit solves. ConfluxKit is the tooling layer underneath every other submission. Three projects in this hackathon (ConfluxMind, FlowCNH, SponsorVault) are built using ConfluxKit — real production usage at launch.

**Secondary — Conflux Ecosystem Grants recipients:**
Every team receiving a Conflux grant needs to build on eSpace quickly and correctly. The Conflux Foundation has direct incentive to adopt ConfluxKit as the official developer toolkit — it reduces support burden, improves submission quality, and increases grant ROI.

**Tertiary — AI-first developers using Claude Code and Cursor:**
The MCP server is a category-defining feature that no other Web3 chain has. Any developer who uses AI coding tools and wants to build on Conflux now has a native integration. This audience will grow as MCP adoption expands across IDEs in 2026.

### Distribution

**Phase 1 — Hackathon (now → April 20):**

- All packages published to npm under `@confluxkit/` scope
- MCP server live and testable with Claude Code
- Three internal projects using ConfluxKit as their foundation
- Submit to Global Hackfest 2026 targeting Main Award + Best Developer Tool

**Phase 2 — Ecosystem adoption (Month 1–2):**

- Apply for Conflux Ecosystem Grants (developer tooling is highest-priority category)
- Submit ConfluxKit MCP server to the official MCP server registry (modelcontextprotocol.io)
- Open PR to Conflux official documentation to list ConfluxKit as the recommended developer toolkit
- Publish "Build on Conflux with Claude Code in 5 minutes" tutorial on Conflux forum and Mirror
- Reach out to cfxdevkit maintainers for potential merger or official integration

**Phase 3 — Standard tooling (Month 3–6):**

- Coordinate with Conflux Foundation for inclusion in official onboarding documentation
- Add ConfluxKit MCP server to Claude Code's recommended MCP server list
- Hardhat plugin release for teams preferring Hardhat over Foundry
- Target 1,000 npm downloads/month within 90 days of stable release

### Key Metrics

| Metric | 30-Day Target | 90-Day Target |
| --- | --- | --- |
| npm installs (`create-conflux-app`) | 100 | 1,000 |
| MCP server active connections | 20 | 200 |
| Webhook relay deployments | 10 | 100 |
| GitHub stars | 30 | 150 |
| Projects built using ConfluxKit | 5 | 30 |
| External contributors | 2 | 10 |

---

## Conflux Integration

ConfluxKit is entirely about making Conflux eSpace's unique features accessible — it only exists because of Conflux's specific architecture:

- [ ] Core Space
- [x] **eSpace** — All SDK clients, React hooks, and scaffold templates target Conflux eSpace. The MCP server exposes eSpace mainnet (Chain ID: 1030) and testnet (Chain ID: 71) configurations as tool call responses. The webhook relay handles Conflux eSpace's Tree-Graph event ordering natively.
- [ ] Cross-Space Bridge
- [x] **Gas Sponsorship** — `SponsorWhitelistControl` at `0x0888000000000000000000000000000000000001` is the most prominent Conflux-specific feature in the entire SDK. The MCP server's `get_gas_sponsorship_setup()` tool call is the primary reason developers will install ConfluxKit — it turns a 2-day integration into a 5-minute one. The `useGasSponsor()` React hook and `SponsorManagerClient` TypeScript class are built around this built-in.
- [x] **Built-in Contracts** — Deep integration with both Conflux built-in contracts:
  - `SponsorWhitelistControl` (`0x0888...0001`) — Gas Sponsorship management; the MCP server exposes its full ABI and usage patterns as tool calls
  - `Staking` (`0x0888...0002`) — Native CFX staking data; exposed via `get_staking_apy()` MCP tool and `StakingABI` in the SDK
- [x] **Partner Integrations:**
  - **Pyth Network** — `get_pyth_feed_id()` MCP tool returns verified Pyth price feed IDs for Conflux eSpace assets (CFX/USD, USDT/USD, AxCNH/CNH, ETH/USD, BTC/USD); `usePythPrice()` React hook fetches real-time prices from the on-chain Pyth oracle; eliminates the most common Pyth integration mistake (wrong feed ID)
  - **dForce Unitus** — Full ABI and address exposed via `get_contract_abi("dForceUnitus")` MCP tool; `DForceClient` TypeScript class and `useDForce()` React hook pre-built
  - **SHUI Finance** — sFX staking ABI and address via MCP server; `SHUIClient` and `useSFX()` hook pre-built
  - **AFlux (Eliza AI Framework)** — MCP server includes `scaffold_conflux_project("ai-agent")` which generates an AFlux-based project template; ConfluxKit is the bridge between AI agent development and Conflux eSpace DeFi protocols

---

## Features

- **MCP server with 8 tool calls** — Full Conflux eSpace developer context for Claude Code, Cursor, and any MCP-compatible AI tool; eliminates hallucinated addresses and wrong built-in contract usage
- **Zero-config webhook relay** — Subscribe to any Conflux eSpace contract event and relay to Telegram, Discord, Slack, HTTP webhook, or email (SendGrid); deduplication via txHash+logIndex to prevent uncle block duplicates; in-memory retry queue with exponential backoff
- **`create-conflux-app` CLI** — One command generates a complete project with correct chain configs, verified addresses, MCP server config, and webhook relay config; from zero to running testnet in 3 minutes
- **`useGasSponsor()` React hook** — Real-time sponsor balance, runway projection, and `fund()` action; turns Gas Sponsorship from a 2-day integration into a single import
- **`SponsorManagerClient` TypeScript class** — Typed Gas Sponsorship management: `fund()`, `setSponsorForGas()`, `setSponsorForCollateral()`, `addToWhitelist()`, `removeFromWhitelist()`, `getRunway()`, `getSponsorInfo()`
- **Typed SDK for dForce, SHUI, AxCNH, USDT0** — Every major Conflux eSpace protocol pre-wrapped with TypeScript types via `DForceClient`, `SHUIClient`, and `TokenClient` classes; no ABI hunting, no address guessing
- **Pyth price feed integration** — `usePythPrice(feedId)` React hook and `get_pyth_feed_id()` MCP tool with verified feed IDs for CFX/USD, USDT/USD, AxCNH/CNH, ETH/USD, BTC/USD
- **Hardhat Ignition + Foundry templates** — Pre-configured deployment scripts for Conflux eSpace testnet and mainnet; one command deploys and verifies

---

## Technology Stack

- **MCP Server:** Node.js 20, TypeScript, `@modelcontextprotocol/sdk` — implements the full MCP tool call protocol; runs as a local stdio process compatible with Claude Code and Cursor
- **Webhook Relay:** Node.js 20, TypeScript, `ethers.js` v6 (event subscription), in-memory retry queue with exponential backoff, `axios` (HTTP delivery to Telegram, Discord, Slack, SendGrid, generic webhooks)
- **SDK:** TypeScript 5, Viem v2, Ethers.js v6 compatibility layer — `@confluxkit/sdk` published to npm
- **React Hooks:** React 18, ethers.js v6 — `@confluxkit/react` published to npm; works with any injected provider (MetaMask, Fluent Wallet)
- **CLI:** Node.js 20, Commander.js, Inquirer.js, degit — `create-conflux-app` published to npm
- **Contracts (examples):** Solidity ^0.8.24, Hardhat with Ignition, Foundry — `@confluxkit/contracts` as Forge library
- **cfxdevkit compatible:** Designed to work alongside `@cfxdevkit/core` and `@cfxdevkit/services` — ConfluxKit is a higher-level layer, not a replacement
- **Conflux-Specific:** `SponsorWhitelistControl` ABI, `Staking` ABI, Conflux eSpace mainnet/testnet viem chain objects, ConfluxScan API for contract verification
- **Testing:** Jest (MCP server tool call tests), Vitest (SDK unit tests), React Testing Library (hook tests), Foundry (contract tests)
- **CI/CD:** GitHub Actions — lint, test, build on PR; automated npm publish on version tag; MCP server integration test against Claude Code

---

## Setup Instructions

### Prerequisites

- Node.js v20+
- Git
- Claude Code, Cursor, or any MCP-compatible AI coding tool (for MCP server features)
- Conflux wallet — Fluent Wallet or MetaMask configured for Conflux eSpace
- Testnet CFX from the [Conflux eSpace faucet](https://efaucet.confluxnetwork.org/)

### Installation

**Option A — Scaffold a new Conflux project (recommended):**

```bash
npx create-conflux-app my-project
cd my-project
```

The CLI prompts you through project type, feature selection, and automatically:

- Generates project structure with correct chain configs
- Creates `conflux-hooks.json` for webhook relay
- Creates `.cursor/mcp.json` or `claude_desktop_config.json` for MCP server
- Pre-populates `.env.example` with all verified Conflux eSpace addresses

**Option B — Add ConfluxKit to an existing project:**

```bash
# MCP server
npm install @confluxkit/mcp

# Webhook relay
npm install @confluxkit/webhook

# TypeScript SDK
npm install @confluxkit/sdk

# React hooks
npm install @confluxkit/react
```

**Option C — Clone and develop locally:**

1. Clone the repository

   ```bash
   git clone https://github.com/najnomics/confluxkit
   cd confluxkit
   ```

2. Install all workspace dependencies

   ```bash
   npm install
   ```

3. Configure environment

   ```bash
   cp .env.example .env
   ```

   Edit `.env`:

   ```env
   # Conflux eSpace
   CONFLUX_ESPACE_RPC=https://evm.confluxrpc.com
   CONFLUX_ESPACE_TESTNET_RPC=https://evmtestnet.confluxrpc.com

   # Conflux built-ins (canonical — do not change)
   SPONSOR_WHITELIST_CONTROL=0x0888000000000000000000000000000000000001
   STAKING_BUILTIN=0x0888000000000000000000000000000000000002

   # Protocol addresses — eSpace mainnet
   DFORCE_UNITROLLER=0x...
   SHUI_STAKING=0x...
   SFX_TOKEN=0x...
   WALLFREEX_ROUTER=0x...
   AXCNH_ADDRESS=0x...
   USDT0_ADDRESS=0x...

   # Pyth
   PYTH_CONTRACT=0x...

   # Webhook relay destinations (optional)
   TELEGRAM_BOT_TOKEN=your_token
   TELEGRAM_CHAT_ID=your_chat_id
   DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...
   SENDGRID_API_KEY=your_key

   # Deployer
   PRIVATE_KEY=your_private_key
   ```

4. Build all packages

   ```bash
   npm run build
   ```

5. Run the application

   ```bash
   npm start
   ```

### Testing

```bash
# Run all tests
npm test

# MCP server tool call tests
npm run test:mcp

# SDK unit tests
npm run test:sdk

# React hook tests
npm run test:react

# Webhook relay tests
npm run test:webhook

# End-to-end: scaffold a project and verify it compiles
npm run test:e2e
```

---

## Usage

### Connecting the MCP Server to Claude Code

1. Install ConfluxKit: `npm install -g @confluxkit/mcp`

1. Add to your Claude Code config (`~/.claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "confluxkit": {
      "command": "confluxkit-mcp",
      "args": ["--network", "testnet"]
    }
  }
}
```

1. Restart Claude Code. The MCP server is now active.

1. Ask Claude Code naturally:

```text
"Set up Gas Sponsorship for my FlowCNH contract at 0xABC..."
→ Claude calls get_gas_sponsorship_setup("0xABC...") and returns a complete setup script

"What's the dForce Unitus address on Conflux eSpace testnet?"
→ Claude calls get_contract_address("dForceUnitus", "testnet") → returns verified address

"Generate a deploy script for a SponsorManager contract"
→ Claude calls get_deploy_script("SponsorManager", "testnet") → returns Hardhat Ignition script

"What's the Pyth feed ID for AxCNH/CNH?"
→ Claude calls get_pyth_feed_id("AxCNH/CNH") → returns verified feed ID

"Scaffold an AI agent project using AFlux on Conflux"
→ Claude calls scaffold_conflux_project("ai-agent", ["aflux", "dforce", "gas-sponsorship"])
→ Returns complete file tree ready to clone
```

### Setting Up the Webhook Relay

1. Create `conflux-hooks.json` in your project root:

```json
{
  "network": "mainnet",
  "rpc": "https://evm.confluxrpc.com",
  "subscriptions": [
    {
      "name": "Sponsor balance alert",
      "contract": "0xYourSponsorManagerAddress",
      "event": "SponsorBalanceLow",
      "abi": "SponsorManager",
      "filter": { "thresholdDays": 3 },
      "destinations": [
        {
          "type": "telegram",
          "chatId": "-1001234567890",
          "message": "⚠️ Gas Sponsorship balance low — {{daysRemaining}} days remaining for {{contractName}}"
        },
        {
          "type": "webhook",
          "url": "https://your-monitoring-api.com/conflux-events",
          "headers": { "Authorization": "Bearer your-token" }
        }
      ]
    },
    {
      "name": "dForce rate spike",
      "contract": "0xDForceUnitrollerAddress",
      "event": "MarketEntered",
      "abi": "dForceUnitus",
      "destinations": [
        { "type": "discord", "webhookUrl": "https://discord.com/api/webhooks/your-webhook" }
      ]
    }
  ]
}
```

1. Start the relay:

```bash
npx conflux-relay start
# → Subscribing to 2 events on Conflux eSpace mainnet
# → SponsorBalanceLow @ 0xYourSponsorManager → Telegram + Webhook
# → MarketEntered @ 0xDForceUnitroller → Discord
# → Relay running. Press Ctrl+C to stop.
```

For 24/7 operation, deploy the relay process to any Node.js hosting platform (Railway, Render, or a VPS). The relay is a single long-running Node.js process with no external dependencies.

### Using the React Hooks

```typescript
import { useGasSponsor, useAxCNH, useDForce } from '@confluxkit/react';

function MyDApp() {
  // Gas Sponsorship — real-time balance and runway
  const { isSponsored, balance, runway, fund } = useGasSponsor('0xYourContract');

  // AxCNH — balance and peg deviation
  const { balance: axcnhBalance, pegDeviation } = useAxCNH();

  // dForce — live lending rates
  const { supplyAPY, borrowAPY, utilization } = useDForce('USDT0');

  return (
    <div>
      {isSponsored && <p>Gas-free · Runway: {runway} days</p>}
      <p>AxCNH balance: {axcnhBalance} · Peg: {pegDeviation}%</p>
      <p>dForce USDT0 supply APY: {supplyAPY}%</p>
      <button onClick={() => fund('1000')}>Top up sponsor</button>
    </div>
  );
}
```

### Using the TypeScript SDK

```typescript
import { SponsorManagerClient, DForceClient } from '@confluxkit/sdk';

// Configure Gas Sponsorship for your contract
const sponsor = new SponsorManagerClient({
  rpcUrl: 'https://evm.confluxrpc.com',
  privateKey: process.env.PRIVATE_KEY,
});

// Fund gas sponsorship — deposit 10 CFX
const txHash = await sponsor.fund('0xYourDApp', '10');
console.log(`Sponsor funded: ${txHash}`);

// Check runway
const days = await sponsor.getRunway('0xYourDApp', 0.001, 100);
console.log(`Runway: ${days} days`);

// Whitelist all users
await sponsor.addToWhitelist('0xYourDApp', ['0x0000000000000000000000000000000000000000']);

// Query dForce rates
const dforce = new DForceClient({ rpcUrl: 'https://evm.confluxrpc.com' });
const rates = await dforce.getMarketRates('USDT0');
console.log(`Supply APY: ${rates.supplyAPY}% · Borrow APY: ${rates.borrowAPY}%`);
```

---

## Demo

- **Demo Video:** [YouTube — ConfluxKit Demo](https://youtu.be/U6P8lNzqEAU)
- **Slides:** [ConfluxKit Presentation](https://gamma.app/docs/The-complete-developer-toolkit-for-Conflux-eSpace-291yo4443bqhmb6)
- **Terminal Demo:** Run `npm run demo` locally

---

## Architecture

```text
┌──────────────────────────────────────────────────────────────────────┐
│                    AI Coding Tools (Layer 1)                          │
│                                                                       │
│  Claude Code · Cursor · any MCP-compatible IDE                       │
│       │                                                               │
│       │  MCP tool calls (stdio)                                      │
│       ▼                                                               │
│  ┌──────────────────────────────────────────────────────────────┐    │
│  │                @confluxkit/mcp server                         │    │
│  │                                                               │    │
│  │  get_contract_address()     get_contract_abi()               │    │
│  │  get_gas_sponsorship_setup() get_pyth_feed_id()              │    │
│  │  scaffold_conflux_project() get_deploy_script()              │    │
│  │  explain_conflux_pattern()  get_staking_apy()                │    │
│  │                                                               │    │
│  │  Reads from: address registry · ABI registry · templates     │    │
│  └──────────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────┐
│                  On-Chain → Off-Chain Bridge (Layer 2)                │
│                                                                       │
│  Conflux eSpace contracts emit events                                │
│       │  (Tree-Graph-aware event subscription)                       │
│       ▼                                                               │
│  ┌──────────────────────────────────────────────────────────────┐    │
│  │               @confluxkit/webhook relay                       │    │
│  │                                                               │    │
│  │  Subscribes to configured contract events via eSpace RPC     │    │
│  │  Handles Tree-Graph uncle block deduplication                 │    │
│  │  Persistent retry queue (Bull + Redis or in-memory)          │    │
│  │  Delivers to: Telegram · Discord · Slack · HTTP · Email      │    │
│  └──────────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────┐
│                  dApp Development Layer (Layer 3 + 4)                 │
│                                                                       │
│  ┌────────────────────────┐   ┌───────────────────────────────────┐  │
│  │   @confluxkit/sdk      │   │   @confluxkit/react hooks         │  │
│  │                        │   │                                   │  │
│  │   SponsorManagerClient │   │   useGasSponsor()                 │  │
│  │   dForceClient         │   │   useAxCNH()                      │  │
│  │   SHUIClient           │   │   useDForce()                     │  │
│  │   AxCNHClient          │   │   useSFX()                        │  │
│  │   USDT0Client          │   │   usePythPrice()                  │  │
│  └────────────────────────┘   │   useConfluxNetwork()             │  │
│                               └───────────────────────────────────┘  │
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐    │
│  │              create-conflux-app CLI scaffold                  │    │
│  │                                                               │    │
│  │  npx create-conflux-app → complete project in 3 minutes      │    │
│  │  Includes: chain configs · .env.example · MCP config         │    │
│  │  Webhook config · Hardhat Ignition scripts · README template  │    │
│  └──────────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────┐
│            Conflux eSpace Protocol Layer (read-only)                  │
│                                                                       │
│  SponsorWhitelistControl (0x0888...0001) · Staking (0x0888...0002)   │
│  dForce Unitus · SHUI Finance sFX · WallFreeX · AxCNH · USDT0       │
│  Pyth Network price feeds · GeckoTerminal DEX data                   │
└──────────────────────────────────────────────────────────────────────┘
```

**Key Design Decisions:**

- **MCP server over a REST API.** A REST API would require developers to read docs and write integration code. An MCP server integrates directly into the developer's AI coding tool — the AI reads the tool catalog and calls ConfluxKit automatically when the developer describes what they want. The integration is invisible; the result is correct Conflux code appearing where incorrect Ethereum code used to be.
- **Tree-Graph-aware webhook relay.** Conflux's parallel block structure means naive event subscription (treating every event log as canonical) produces duplicate and phantom events from uncle blocks. The relay deduplicates by transaction hash + log index — ensuring each unique event is delivered exactly once regardless of block reorganization. This is the hardest part of the webhook relay to get right and the most common mistake in Conflux event tooling.
- **Address registry as JSON, not hardcoded.** ConfluxKit's address registry (`packages/mcp/src/registry/addresses.json`) is a versioned JSON file, not hardcoded TypeScript constants. When protocol addresses change or new protocols are added, a single JSON edit updates the MCP server, SDK, and CLI scaffold simultaneously — no package rebuild required for address updates.
- **cfxdevkit composability.** ConfluxKit is designed as a higher-level layer on top of cfxdevkit, not a competitor to it. Teams using `@cfxdevkit/core` for low-level RPC clients can add ConfluxKit for higher-level abstractions (MCP, Gas Sponsorship SDK, webhook relay) — increasing the chance of official Conflux Foundation endorsement.

---

## Smart Contracts

ConfluxKit ships as a library and developer tool, not as deployed protocol contracts. The following are example contracts generated by `create-conflux-app` and used in the demo:

### Testnet (Conflux eSpace Testnet — Chain ID: 71)

| Contract | Address |
| --- | --- |
| `SponsorManagerExample` | `0x...` (demo deployment) |
| `ExampleVault` | `0x...` (demo deployment) |

*All example contracts verified on [ConfluxScan eSpace](https://evm.confluxscan.io)*

---

## Future Improvements

- **Hardhat plugin** — `@confluxkit/hardhat` for teams who prefer Hardhat over Foundry or Hardhat Ignition; same chain configs, same Gas Sponsorship tasks, same deploy utilities
- **Core Space MCP tools** — Extend the MCP server with Core Space-specific tool calls: `get_core_space_address()`, `explain_cvm_pattern()`, `get_cross_space_bridge_setup()`; makes ConfluxKit the unified developer tool for the full dual-space architecture
- **AFlux scaffold template** — `scaffold_conflux_project("ai-agent")` currently generates a basic AFlux template; extend it with pre-wired dForce, SHUI, and Gas Sponsorship integrations so AI agent builders on Conflux have a DeFi-aware starting point
- **MCP server cloud hosting** — Host ConfluxKit MCP server at a public URL so developers can connect without local installation; enables MCP integration in browser-based AI tools that don't support local stdio servers
- **Webhook relay SaaS** — Hosted webhook relay at relay.confluxkit.dev where developers configure subscriptions via UI; no infrastructure required; monetized via usage tiers; free tier for hackathon participants
- **ConfluxScan plugin** — Browser extension that injects ConfluxKit context (contract type, ABI, Gas Sponsorship status) into ConfluxScan contract pages; turns the block explorer into an interactive developer reference
- **Wagmi v2 + TanStack Query hooks** — Rewrite React hooks to use wagmi v2 `useReadContract`/`useWriteContract` patterns and TanStack Query for caching; currently hooks use raw ethers.js with manual state management
- **GeckoTerminal DEX integration** — `useDEXPool(poolAddress)` hook providing live DEX price, volume, and liquidity data via `@cfxdevkit/services` GeckoTerminal SDK
- **Redis-backed persistent queue** — Replace the in-memory retry queue with Bull + Redis for production-grade webhook delivery that survives process restarts
- **Known Limitations:** The MCP server's address registry is maintained manually — automated on-chain registry reads are planned for v2 to eliminate the need for manual updates when protocol addresses change. The webhook relay uses an in-memory retry queue — events are lost on process crash; Redis-backed persistence is planned for v2. The `create-conflux-app` CLI uses static templates; more dynamic template generation based on feature selection is v2 scope.

---

## License

This project is licensed under the MIT License — see the [LICENSE](./LICENSE) file for details.

---

## Acknowledgments

- **Conflux Network** — For the `SponsorWhitelistControl` and `Staking` built-in contracts that ConfluxKit abstracts; for Bounty 04 (MCP Server) and Bounty 05 (Webhook Relay) which directly inspired ConfluxKit's two most innovative features; and for the eSpace infrastructure that makes all ConfluxKit-based projects possible
- **Anthropic / Model Context Protocol team** — For the MCP specification (`@modelcontextprotocol/sdk`) that makes AI-native developer tooling possible; ConfluxKit's MCP server is built on the official MCP TypeScript SDK
- **cfxdevkit maintainers** — For `@cfxdevkit/core`, `@cfxdevkit/services`, and `@cfxdevkit/wallet` packages that ConfluxKit builds on top of; ConfluxKit is a higher-level layer, not a replacement, for the excellent cfxdevkit foundation
- **Pyth Network** — For the price oracle feeds that `get_pyth_feed_id()` MCP tool exposes and `usePythPrice()` React hook consumes; accurate feed IDs are one of the most common Pyth integration errors that ConfluxKit eliminates
- **dForce** — For the Unitus lending market whose ABI and addresses the MCP server exposes; dForce's DeFAI vision aligns directly with ConfluxKit's goal of AI-native DeFi development
- **SHUI Finance** — For the sFX staking interface whose ABI the MCP server and SDK expose
- **ConfluxBox team (SummerHackfest 2025)** — For setting the bar with a real-time dev dashboard that proved developer tooling wins prizes on Conflux; ConfluxKit is the next evolution of that vision
- **Scaffold-ETH / create-eth-app teams** — Conceptual inspiration for the `create-conflux-app` CLI; ConfluxKit is an independent implementation with MCP-native features that have no equivalent in the Ethereum tooling ecosystem
- **ethers.js team** — For the TypeScript Ethereum client library that underpins the ConfluxKit SDK and React hooks
