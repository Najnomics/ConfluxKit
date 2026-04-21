/**
 * Project scaffold templates for Conflux eSpace.
 *
 * Each template describes the file tree and key file contents that make up
 * a ready-to-use project scaffold.
 */

export interface TemplateFile {
  path: string;
  description: string;
  /** Optional inline content (short files only). */
  content?: string;
}

export interface ProjectTemplate {
  name: string;
  description: string;
  files: TemplateFile[];
}

// ── Hardhat + Ignition ─────────────────────────────────────────────────────

const hardhatTemplate: ProjectTemplate = {
  name: "hardhat",
  description:
    "Hardhat + Ignition project pre-configured for Conflux eSpace with gas sponsorship example",
  files: [
    { path: "package.json", description: "Node project with hardhat, ethers, ignition" },
    {
      path: "hardhat.config.ts",
      description: "Hardhat config with Conflux eSpace mainnet & testnet networks",
      content: `import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";

const config: HardhatUserConfig = {
  solidity: "0.8.24",
  networks: {
    confluxESpaceTestnet: {
      url: "https://evmtestnet.confluxrpc.com",
      chainId: 71,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },
    confluxESpace: {
      url: "https://evm.confluxrpc.com",
      chainId: 1030,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },
  },
};

export default config;`,
    },
    { path: "contracts/Greeter.sol", description: "Sample contract with gas sponsorship" },
    {
      path: "ignition/modules/Greeter.ts",
      description: "Ignition deployment module",
      content: `import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("Greeter", (m) => {
  const greeter = m.contract("Greeter");
  return { greeter };
});`,
    },
    { path: "test/Greeter.test.ts", description: "Mocha + Chai tests" },
    { path: ".env.example", description: "Environment variables template" },
    { path: "tsconfig.json", description: "TypeScript configuration" },
    { path: ".gitignore", description: "Git ignore rules" },
    { path: "README.md", description: "Project documentation" },
  ],
};

// ── Foundry ────────────────────────────────────────────────────────────────

const foundryTemplate: ProjectTemplate = {
  name: "foundry",
  description:
    "Foundry project pre-configured for Conflux eSpace with forge scripts and tests",
  files: [
    {
      path: "foundry.toml",
      description: "Foundry config with Conflux RPC profiles",
      content: `[profile.default]
src = "src"
out = "out"
libs = ["lib"]
solc_version = "0.8.24"

[rpc_endpoints]
conflux_espace = "https://evm.confluxrpc.com"
conflux_testnet = "https://evmtestnet.confluxrpc.com"

[etherscan]
conflux_espace = { key = "\${CONFLUXSCAN_API_KEY}", url = "https://evmapi.confluxscan.io/api" }`,
    },
    { path: "src/Greeter.sol", description: "Sample contract with gas sponsorship" },
    { path: "test/Greeter.t.sol", description: "Forge tests" },
    {
      path: "script/Deploy.s.sol",
      description: "Forge deploy script",
      content: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Script.sol";
import "../src/Greeter.sol";

contract DeployScript is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        new Greeter();

        vm.stopBroadcast();
    }
}`,
    },
    { path: ".env.example", description: "Environment variables template" },
    { path: ".gitignore", description: "Git ignore rules" },
    { path: "README.md", description: "Project documentation" },
  ],
};

// ── Full-Stack (Next.js + Hardhat) ─────────────────────────────────────────

const fullstackTemplate: ProjectTemplate = {
  name: "fullstack",
  description:
    "Next.js frontend + Hardhat contracts monorepo for Conflux eSpace dApps",
  files: [
    { path: "package.json", description: "Workspace root" },
    { path: "packages/contracts/package.json", description: "Hardhat contracts sub-package" },
    { path: "packages/contracts/hardhat.config.ts", description: "Hardhat config with Conflux networks" },
    { path: "packages/contracts/contracts/Greeter.sol", description: "Sample contract" },
    { path: "packages/contracts/ignition/modules/Greeter.ts", description: "Ignition module" },
    { path: "packages/contracts/test/Greeter.test.ts", description: "Contract tests" },
    { path: "packages/web/package.json", description: "Next.js frontend sub-package" },
    { path: "packages/web/src/app/page.tsx", description: "Home page with wallet connect" },
    { path: "packages/web/src/app/layout.tsx", description: "Root layout with providers" },
    {
      path: "packages/web/src/lib/wagmi.ts",
      description: "Wagmi config for Conflux eSpace",
      content: `import { createConfig, http } from "wagmi";
import { defineChain } from "viem";

export const confluxESpace = defineChain({
  id: 1030,
  name: "Conflux eSpace",
  nativeCurrency: { name: "CFX", symbol: "CFX", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://evm.confluxrpc.com"] },
  },
  blockExplorers: {
    default: { name: "ConfluxScan", url: "https://evm.confluxscan.io" },
  },
});

export const config = createConfig({
  chains: [confluxESpace],
  transports: { [confluxESpace.id]: http() },
});`,
    },
    { path: "packages/web/src/hooks/useGreeter.ts", description: "React hook for Greeter contract" },
    { path: "packages/web/tailwind.config.ts", description: "Tailwind CSS config" },
    { path: "packages/web/tsconfig.json", description: "TypeScript configuration" },
    { path: ".gitignore", description: "Git ignore rules" },
    { path: "README.md", description: "Project documentation" },
  ],
};

// ── AI Agent (AFlux) ───────────────────────────────────────────────────────

const aiAgentTemplate: ProjectTemplate = {
  name: "ai-agent",
  description:
    "AFlux-style AI agent project that interacts with Conflux eSpace contracts",
  files: [
    { path: "package.json", description: "Node project with ethers, openai, dotenv" },
    { path: "tsconfig.json", description: "TypeScript configuration" },
    {
      path: "src/agent.ts",
      description: "Main AI agent entry point",
      content: `import { ethers } from "ethers";

const provider = new ethers.JsonRpcProvider("https://evm.confluxrpc.com");

export async function runAgent() {
  // 1. Read on-chain state
  const balance = await provider.getBalance("0x...");
  console.log("Balance:", ethers.formatEther(balance), "CFX");

  // 2. AI decides action (integrate your LLM here)
  // const decision = await llm.chat("Should I stake?");

  // 3. Execute transaction
  // const wallet = new ethers.Wallet(process.env.PRIVATE_KEY!, provider);
  // await stakingContract.connect(wallet).deposit(amount);
}

runAgent().catch(console.error);`,
    },
    { path: "src/contracts.ts", description: "Contract ABIs and addresses" },
    { path: "src/tools.ts", description: "LLM function-calling tool definitions" },
    { path: "src/prompts.ts", description: "System prompts for the AI agent" },
    { path: ".env.example", description: "Environment variables (PRIVATE_KEY, OPENAI_API_KEY)" },
    { path: ".gitignore", description: "Git ignore rules" },
    { path: "README.md", description: "Project documentation" },
  ],
};

// ── Exports ────────────────────────────────────────────────────────────────

export const TEMPLATES: Record<string, ProjectTemplate> = {
  hardhat: hardhatTemplate,
  foundry: foundryTemplate,
  fullstack: fullstackTemplate,
  "ai-agent": aiAgentTemplate,
};

export function getTemplate(name: string): ProjectTemplate | undefined {
  return TEMPLATES[name];
}

export function listTemplates(): string[] {
  return Object.keys(TEMPLATES);
}
