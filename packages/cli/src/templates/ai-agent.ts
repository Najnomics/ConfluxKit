import { Feature } from '../generator';

/* ------------------------------------------------------------------ */
/*  package.json                                                      */
/* ------------------------------------------------------------------ */
export function getPackageJson(name: string, features: Feature[]): string {
  const deps: Record<string, string> = {
    '@ai16z/eliza': '^0.1.0',
    viem: '^2.18.0',
    dotenv: '^16.4.0',
  };

  if (features.includes('dforce')) {
    deps['@openzeppelin/contracts'] = '^5.0.0';
  }

  const pkg = {
    name,
    version: '0.1.0',
    description: `${name} — AI Agent for Conflux eSpace`,
    type: 'module',
    scripts: {
      start: 'node --loader ts-node/esm src/index.ts',
      build: 'tsc',
      dev: 'node --loader ts-node/esm --watch src/index.ts',
    },
    dependencies: deps,
    devDependencies: {
      typescript: '^5.5.0',
      '@types/node': '^20.0.0',
      'ts-node': '^10.9.0',
    },
  };

  return JSON.stringify(pkg, null, 2);
}

/* ------------------------------------------------------------------ */
/*  src/index.ts — Agent entry point                                  */
/* ------------------------------------------------------------------ */
export function getAgentEntry(): string {
  return `import { createAgent } from "./agent";
import * as dotenv from "dotenv";

dotenv.config();

async function main() {
  console.log("Starting Conflux eSpace AI Agent...");
  const agent = await createAgent();
  console.log("Agent is running. Listening for tasks...");

  // Keep the process alive
  process.on("SIGINT", () => {
    console.log("Shutting down agent...");
    process.exit(0);
  });
}

main().catch(console.error);
`;
}

/* ------------------------------------------------------------------ */
/*  src/agent.ts — Agent configuration                                */
/* ------------------------------------------------------------------ */
export function getAgentConfig(): string {
  return `import { createPublicClient, createWalletClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { confluxEspaceActions } from "./actions/conflux";

// Conflux eSpace chain definition
const confluxEspace = {
  id: 1030,
  name: "Conflux eSpace",
  nativeCurrency: { name: "CFX", symbol: "CFX", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://evm.confluxrpc.com"] },
  },
  blockExplorers: {
    default: { name: "ConfluxScan", url: "https://evm.confluxscan.io" },
  },
} as const;

export async function createAgent() {
  const privateKey = process.env.PRIVATE_KEY;
  if (!privateKey) {
    throw new Error("PRIVATE_KEY environment variable is required");
  }

  const account = privateKeyToAccount(privateKey as \`0x\${string}\`);

  const publicClient = createPublicClient({
    chain: confluxEspace,
    transport: http(),
  });

  const walletClient = createWalletClient({
    account,
    chain: confluxEspace,
    transport: http(),
  });

  const actions = confluxEspaceActions(publicClient, walletClient);

  return {
    publicClient,
    walletClient,
    actions,
    account,
  };
}
`;
}

/* ------------------------------------------------------------------ */
/*  src/actions/conflux.ts — Conflux eSpace action handlers           */
/* ------------------------------------------------------------------ */
export function getActions(): string {
  return `import { PublicClient, WalletClient, parseEther, formatEther } from "viem";

/**
 * Conflux eSpace action handlers for the AI agent.
 * Each action is a function the agent can call in response to user commands.
 */
export function confluxEspaceActions(
  publicClient: PublicClient,
  walletClient: WalletClient,
) {
  return {
    /**
     * Get the CFX balance of an address
     */
    async getBalance(address: string): Promise<string> {
      const balance = await publicClient.getBalance({
        address: address as \`0x\${string}\`,
      });
      return formatEther(balance);
    },

    /**
     * Send CFX to an address
     */
    async sendCFX(to: string, amount: string): Promise<string> {
      const hash = await walletClient.sendTransaction({
        to: to as \`0x\${string}\`,
        value: parseEther(amount),
      });
      return hash;
    },

    /**
     * Get the current block number
     */
    async getBlockNumber(): Promise<bigint> {
      return publicClient.getBlockNumber();
    },

    /**
     * Read a contract (generic)
     */
    async readContract(params: {
      address: string;
      abi: any[];
      functionName: string;
      args?: any[];
    }): Promise<any> {
      return publicClient.readContract({
        address: params.address as \`0x\${string}\`,
        abi: params.abi,
        functionName: params.functionName,
        args: params.args,
      });
    },

    /**
     * Write to a contract (generic)
     */
    async writeContract(params: {
      address: string;
      abi: any[];
      functionName: string;
      args?: any[];
      value?: string;
    }): Promise<string> {
      const hash = await walletClient.writeContract({
        address: params.address as \`0x\${string}\`,
        abi: params.abi,
        functionName: params.functionName,
        args: params.args || [],
        value: params.value ? parseEther(params.value) : undefined,
      });
      return hash;
    },
  };
}
`;
}

/* ------------------------------------------------------------------ */
/*  src/actions/defi.ts — DeFi integration stubs                      */
/* ------------------------------------------------------------------ */
export function getDefiStubs(features: Feature[]): string {
  const sections: string[] = [
    `import { PublicClient, WalletClient, parseEther } from "viem";

/**
 * DeFi integration stubs for Conflux eSpace protocols.
 * Implement the full logic by consulting each protocol's documentation.
 */
`,
  ];

  if (features.includes('dforce')) {
    sections.push(`
/* ------------------------------------------------------------------ */
/*  dForce Lending                                                    */
/* ------------------------------------------------------------------ */

// dForce Controller on Conflux eSpace
const DFORCE_CONTROLLER = "0x4a65e76bE1b4e8dd6eF618277Fe55Da48D42D11C";

export async function dForceSupply(
  _walletClient: WalletClient,
  _token: string,
  _amount: bigint,
): Promise<string> {
  // TODO: Implement dForce supply
  // 1. Approve iToken contract to spend \`token\`
  // 2. Call iToken.mint(_amount)
  throw new Error("dForce supply not implemented — see docs.dforce.network");
}

export async function dForceBorrow(
  _walletClient: WalletClient,
  _iToken: string,
  _amount: bigint,
): Promise<string> {
  // TODO: Implement dForce borrow
  // 1. Ensure collateral is supplied via enterMarkets()
  // 2. Call iToken.borrow(_amount)
  throw new Error("dForce borrow not implemented — see docs.dforce.network");
}
`);
  }

  if (features.includes('shui')) {
    sections.push(`
/* ------------------------------------------------------------------ */
/*  SHUI DEX                                                          */
/* ------------------------------------------------------------------ */

const SHUI_ROUTER = "0x62b0873055Bf4c9f348F1f2895E3Df2E050B5B27";

export async function shuiSwap(
  _walletClient: WalletClient,
  _tokenIn: string,
  _tokenOut: string,
  _amountIn: bigint,
  _minAmountOut: bigint,
): Promise<string> {
  // TODO: Implement SHUI swap
  // 1. Approve router to spend tokenIn
  // 2. Call router.swapExactTokensForTokens(...)
  throw new Error("SHUI swap not implemented — see SHUI DEX docs");
}
`);
  }

  // Default export
  sections.push(`
export const DEFI_PROTOCOLS = {
  ${features.includes('dforce') ? 'dForce: { controller: DFORCE_CONTROLLER },' : ''}
  ${features.includes('shui') ? 'shui: { router: SHUI_ROUTER },' : ''}
} as const;
`);

  return sections.join('\n');
}

/* ------------------------------------------------------------------ */
/*  tsconfig.json for AI agent                                        */
/* ------------------------------------------------------------------ */
export function getTsConfig(): string {
  return JSON.stringify(
    {
      compilerOptions: {
        target: 'ES2022',
        module: 'ES2022',
        moduleResolution: 'node',
        outDir: 'dist',
        rootDir: 'src',
        strict: true,
        esModuleInterop: true,
        skipLibCheck: true,
        forceConsistentCasingInFileNames: true,
        resolveJsonModule: true,
        declaration: true,
        sourceMap: true,
      },
      include: ['src/**/*'],
      exclude: ['node_modules', 'dist'],
    },
    null,
    2,
  );
}
