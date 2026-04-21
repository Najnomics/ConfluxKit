import { Feature } from '../generator';

/* ------------------------------------------------------------------ */
/*  .gitignore                                                        */
/* ------------------------------------------------------------------ */
export function getGitignore(): string {
  return `# Dependencies
node_modules/

# Build
dist/
out/
artifacts/
cache/
typechain-types/

# Foundry
lib/
broadcast/

# Environment
.env
.env.local
.env.*.local

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Coverage
coverage/
lcov.info

# Next.js
.next/
`;
}

/* ------------------------------------------------------------------ */
/*  .env.example                                                      */
/* ------------------------------------------------------------------ */
export function getEnvExample(): string {
  return `# Conflux eSpace RPC
CONFLUX_ESPACE_RPC_URL=https://evm.confluxrpc.com
CONFLUX_ESPACE_TESTNET_RPC_URL=https://evmtestnet.confluxrpc.com

# Deployer
PRIVATE_KEY=0x_YOUR_PRIVATE_KEY_HERE

# Etherscan-compatible verification (ConfluxScan)
CONFLUXSCAN_API_KEY=

# ConfluxKit Webhook (optional)
CONFLUXKIT_WEBHOOK_SECRET=

# Contract Addresses — Conflux eSpace Mainnet
# ConfluxSponsor (gas sponsorship)
CONFLUX_SPONSOR_ADDRESS=0x0888000000000000000000000000000000000001

# Token Addresses
WCFX_ADDRESS=0x14b2d3bc65e74dae1030eafd8ac30c533c976a9b
USDT_ADDRESS=0xfe97E85d13ABD9c1c33384E796F10B73905637cE
USDT0_ADDRESS=0x3C0fFff4aEAc5e52420ef7Ebec3648f734B3cE64

# dForce
DFORCE_CONTROLLER_ADDRESS=0x4a65e76bE1b4e8dd6eF618277Fe55Da48D42D11C

# SHUI DEX Router
SHUI_ROUTER_ADDRESS=0x62b0873055Bf4c9f348F1f2895E3Df2E050B5B27
`;
}

/* ------------------------------------------------------------------ */
/*  MCP config  (.cursor/mcp.json)                                    */
/* ------------------------------------------------------------------ */
export function getMcpConfig(): string {
  return JSON.stringify(
    {
      mcpServers: {
        confluxkit: {
          command: 'npx',
          args: ['-y', 'confluxkit-mcp'],
          env: {
            CONFLUX_ESPACE_RPC_URL: 'https://evm.confluxrpc.com',
          },
        },
      },
    },
    null,
    2,
  );
}

/* ------------------------------------------------------------------ */
/*  Webhook config  (conflux-hooks.json)                              */
/* ------------------------------------------------------------------ */
export function getWebhookConfig(): string {
  return JSON.stringify(
    {
      $schema: 'https://confluxkit.dev/schemas/hooks.json',
      version: '1.0.0',
      hooks: [
        {
          name: 'transfer-monitor',
          event: 'Transfer(address,address,uint256)',
          chain: 'espace',
          network: 'mainnet',
          contracts: [],
          webhook: {
            url: '${CONFLUXKIT_WEBHOOK_URL}',
            secret: '${CONFLUXKIT_WEBHOOK_SECRET}',
          },
        },
      ],
    },
    null,
    2,
  );
}

/* ------------------------------------------------------------------ */
/*  README template                                                   */
/* ------------------------------------------------------------------ */
export function getReadme(projectName: string, template: string, features: Feature[]): string {
  const featureList = features.length
    ? features.map((f) => `- \`${f}\``).join('\n')
    : '- _No extra features selected_';

  const buildCmd =
    template === 'foundry'
      ? 'forge build'
      : template === 'fullstack'
        ? 'npm run build'
        : 'npx hardhat compile';

  const testCmd =
    template === 'foundry'
      ? 'forge test'
      : template === 'fullstack'
        ? 'npm test'
        : 'npx hardhat test';

  return `# ${projectName}

> Scaffolded with [create-conflux-app](https://github.com/confluxkit/confluxkit) using the **${template}** template.

## Quick Start

\`\`\`bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Edit .env with your private key and API keys

# Build
${buildCmd}

# Test
${testCmd}
\`\`\`

## Conflux eSpace Networks

| Network | Chain ID | RPC |
| ------- | -------- | --- |
| Mainnet | 1030 | https://evm.confluxrpc.com |
| Testnet | 71 | https://evmtestnet.confluxrpc.com |

## Features

${featureList}

## Deployment

\`\`\`bash
${template === 'foundry' ? 'forge script script/Deploy.s.sol --rpc-url $CONFLUX_ESPACE_RPC_URL --broadcast' : 'npx hardhat run scripts/deploy.ts --network confluxEspace'}
\`\`\`

## Resources

- [Conflux eSpace Docs](https://doc.confluxnetwork.org/docs/espace)
- [ConfluxKit Documentation](https://github.com/confluxkit/confluxkit)
- [ConfluxScan](https://evm.confluxscan.io)
`;
}
