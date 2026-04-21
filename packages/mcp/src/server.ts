import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { getContractAddress } from "./tools/get-contract-address.js";
import { getContractAbi } from "./tools/get-contract-abi.js";
import { getGasSponsorshipSetup } from "./tools/get-gas-sponsorship-setup.js";
import { getPythFeedId } from "./tools/get-pyth-feed-id.js";
import { scaffoldProject } from "./tools/scaffold-project.js";
import { getDeployScript } from "./tools/get-deploy-script.js";
import { explainPattern } from "./tools/explain-pattern.js";
import { getStakingApy } from "./tools/get-staking-apy.js";

/**
 * Create and configure the ConfluxKit MCP server.
 * The server exposes 8 tools that give AI coding assistants full awareness
 * of Conflux eSpace contracts, addresses, patterns, and scaffolding.
 */
export function createServer(): McpServer {
  const server = new McpServer({
    name: "confluxkit",
    version: "1.0.0",
  });

  // ── get_contract_address ───────────────────────────────────────────────

  server.tool(
    "get_contract_address",
    "Look up the verified on-chain address of a well-known Conflux eSpace contract (built-in contracts, DeFi protocols, tokens).",
    {
      name: z.string().describe(
        "Contract name to look up, e.g. 'SponsorWhitelistControl', 'WCFX', 'PythOracle'"
      ),
      network: z
        .enum(["mainnet", "testnet"])
        .optional()
        .describe("Network to query. Defaults to 'mainnet'."),
    },
    async (params) => {
      const result = getContractAddress(params);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // ── get_contract_abi ───────────────────────────────────────────────────

  server.tool(
    "get_contract_abi",
    "Retrieve the ABI (Application Binary Interface) for a known Conflux eSpace contract. Supports built-in contracts, ERC-20, dForce Unitus, and SHUI Finance.",
    {
      name: z.string().describe(
        "Contract / interface name, e.g. 'SponsorWhitelistControl', 'Staking', 'ERC20', 'dForceUnitus', 'SHUIFinanceStaking'"
      ),
    },
    async (params) => {
      const result = getContractAbi(params);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // ── get_gas_sponsorship_setup ──────────────────────────────────────────

  server.tool(
    "get_gas_sponsorship_setup",
    "Generate a complete Hardhat script to set up Conflux gas sponsorship for a contract. Configures gas and collateral sponsorship so end-users pay zero fees.",
    {
      contractAddress: z.string().describe(
        "The deployed contract address to sponsor, e.g. '0x1234...abcd'"
      ),
      network: z
        .enum(["mainnet", "testnet"])
        .optional()
        .describe("Target network. Defaults to 'mainnet'."),
      gasFundCfx: z
        .string()
        .optional()
        .describe("Amount of CFX to fund for gas sponsorship. Defaults to '5'."),
      collateralFundCfx: z
        .string()
        .optional()
        .describe("Amount of CFX to fund for collateral sponsorship. Defaults to '10'."),
      whitelistAll: z
        .boolean()
        .optional()
        .describe("Whether to whitelist all users (zero-address wildcard). Defaults to true."),
    },
    async (params) => {
      const result = getGasSponsorshipSetup(params);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // ── get_pyth_feed_id ───────────────────────────────────────────────────

  server.tool(
    "get_pyth_feed_id",
    "Look up the Pyth Network price feed ID for a trading pair available on Conflux eSpace. Returns the 32-byte hex feed ID needed for on-chain oracle queries.",
    {
      pair: z.string().describe(
        "Trading pair symbol, e.g. 'CFX/USD', 'ETH/USD', 'BTC/USD', 'USDT/USD'"
      ),
    },
    async (params) => {
      const result = getPythFeedId(params);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // ── scaffold_conflux_project ───────────────────────────────────────────

  server.tool(
    "scaffold_conflux_project",
    "Get the file tree and key file contents for a new Conflux eSpace project. Supports Hardhat, Foundry, full-stack (Next.js + Hardhat), and AI-agent templates.",
    {
      template: z.string().describe(
        "Template name: 'hardhat', 'foundry', 'fullstack', or 'ai-agent'"
      ),
      features: z.array(z.string()).optional().describe(
        "Optional features to include: 'gas-sponsorship', 'dforce', 'shui', 'axcnh', 'usdt0', 'webhook', 'mcp', 'pyth'"
      ),
    },
    async (params) => {
      const result = scaffoldProject(params);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // ── get_deploy_script ──────────────────────────────────────────────────

  server.tool(
    "get_deploy_script",
    "Generate a ready-to-use Hardhat deploy script for a specific contract type on Conflux eSpace. Includes network configuration, constructor args, and post-deploy steps.",
    {
      contractType: z.string().describe(
        "Contract type: 'erc20', 'greeter', 'sponsored', 'staking-integration', or 'pyth-consumer'"
      ),
      network: z
        .enum(["mainnet", "testnet"])
        .optional()
        .describe("Target network. Defaults to 'mainnet'."),
    },
    async (params) => {
      const result = getDeployScript(params);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // ── explain_conflux_pattern ────────────────────────────────────────────

  server.tool(
    "explain_conflux_pattern",
    "Get a detailed explanation of a Conflux-specific concept or pattern, with code examples where applicable.",
    {
      pattern: z.string().describe(
        "Pattern key: 'gas_sponsorship', 'tree_graph', 'dual_space', 'cross_space_bridge', 'cvm_calls', or 'espace_builtin_contracts'"
      ),
    },
    async (params) => {
      const result = explainPattern(params);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // ── get_staking_apy ────────────────────────────────────────────────────

  server.tool(
    "get_staking_apy",
    "Get current Conflux PoS staking information including estimated APY, the staking contract address, and a code example showing how to stake CFX programmatically.",
    {
      network: z
        .enum(["mainnet", "testnet"])
        .optional()
        .describe("Target network. Defaults to 'mainnet'."),
    },
    async (params) => {
      const result = getStakingApy(params);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  return server;
}
