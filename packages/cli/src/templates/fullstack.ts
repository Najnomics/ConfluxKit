import { Feature } from '../generator';

/* ------------------------------------------------------------------ */
/*  package.json                                                      */
/* ------------------------------------------------------------------ */
export function getPackageJson(name: string, features: Feature[]): string {
  const deps: Record<string, string> = {
    next: '^14.2.0',
    react: '^18.3.0',
    'react-dom': '^18.3.0',
    wagmi: '^2.12.0',
    viem: '^2.18.0',
    '@tanstack/react-query': '^5.50.0',
    dotenv: '^16.4.0',
  };

  const devDeps: Record<string, string> = {
    '@nomicfoundation/hardhat-toolbox': '^5.0.0',
    hardhat: '^2.22.0',
    typescript: '^5.5.0',
    '@types/node': '^20.0.0',
    '@types/react': '^18.3.0',
    '@types/react-dom': '^18.3.0',
    'ts-node': '^10.9.0',
  };

  if (features.includes('gas-sponsorship') || features.includes('dforce') || features.includes('usdt0')) {
    deps['@openzeppelin/contracts'] = '^5.0.0';
  }

  const pkg = {
    name,
    version: '0.1.0',
    private: true,
    description: `${name} — Full-stack Conflux eSpace dApp`,
    scripts: {
      dev: 'next dev',
      build: 'next build',
      start: 'next start',
      compile: 'hardhat compile',
      test: 'hardhat test',
      deploy: 'hardhat run scripts/deploy.ts --network confluxEspace',
      'deploy:testnet': 'hardhat run scripts/deploy.ts --network confluxEspaceTestnet',
    },
    dependencies: deps,
    devDependencies: devDeps,
  };

  return JSON.stringify(pkg, null, 2);
}

/* ------------------------------------------------------------------ */
/*  next.config.js                                                    */
/* ------------------------------------------------------------------ */
export function getNextConfig(): string {
  return `/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config) => {
    config.resolve.fallback = { fs: false, net: false, tls: false };
    return config;
  },
};

module.exports = nextConfig;
`;
}

/* ------------------------------------------------------------------ */
/*  wagmi.config.ts                                                   */
/* ------------------------------------------------------------------ */
export function getWagmiConfig(): string {
  return `import { http, createConfig } from "wagmi";
import { defineChain } from "viem";

export const confluxEspace = defineChain({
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

export const confluxEspaceTestnet = defineChain({
  id: 71,
  name: "Conflux eSpace Testnet",
  nativeCurrency: { name: "CFX", symbol: "CFX", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://evmtestnet.confluxrpc.com"] },
  },
  blockExplorers: {
    default: { name: "ConfluxScan Testnet", url: "https://evmtestnet.confluxscan.io" },
  },
  testnet: true,
});

export const config = createConfig({
  chains: [confluxEspace, confluxEspaceTestnet],
  transports: {
    [confluxEspace.id]: http(),
    [confluxEspaceTestnet.id]: http(),
  },
});
`;
}

/* ------------------------------------------------------------------ */
/*  app/layout.tsx                                                    */
/* ------------------------------------------------------------------ */
export function getLayout(): string {
  return `import type { Metadata } from "next";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Conflux eSpace dApp",
  description: "Built with ConfluxKit + Next.js + wagmi",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
`;
}

/* ------------------------------------------------------------------ */
/*  app/providers.tsx                                                  */
/* ------------------------------------------------------------------ */
export function getProviders(): string {
  return `"use client";

import { WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { config } from "../wagmi.config";

const queryClient = new QueryClient();

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </WagmiProvider>
  );
}
`;
}

/* ------------------------------------------------------------------ */
/*  app/page.tsx                                                      */
/* ------------------------------------------------------------------ */
export function getPage(): string {
  return `"use client";

import { useAccount, useConnect, useDisconnect, useBalance } from "wagmi";
import { injected } from "wagmi/connectors";

export default function Home() {
  const { address, isConnected } = useAccount();
  const { connect } = useConnect();
  const { disconnect } = useDisconnect();
  const { data: balance } = useBalance({ address });

  return (
    <main style={{ padding: "2rem", fontFamily: "system-ui, sans-serif" }}>
      <h1>Conflux eSpace dApp</h1>
      <p style={{ color: "#666" }}>Built with ConfluxKit + wagmi + viem</p>

      {isConnected ? (
        <div>
          <p><strong>Connected:</strong> {address}</p>
          {balance && (
            <p><strong>Balance:</strong> {balance.formatted} {balance.symbol}</p>
          )}
          <button onClick={() => disconnect()} style={buttonStyle}>
            Disconnect
          </button>
        </div>
      ) : (
        <button
          onClick={() => connect({ connector: injected() })}
          style={buttonStyle}
        >
          Connect Wallet
        </button>
      )}

      <hr style={{ margin: "2rem 0" }} />

      <h2>Next Steps</h2>
      <ul>
        <li>Deploy your contracts: <code>npm run deploy:testnet</code></li>
        <li>Update contract addresses in <code>.env.local</code></li>
        <li>Build your UI components in <code>app/</code></li>
      </ul>
    </main>
  );
}

const buttonStyle: React.CSSProperties = {
  padding: "0.75rem 1.5rem",
  fontSize: "1rem",
  background: "#1a1a2e",
  color: "#fff",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
  marginTop: "1rem",
};
`;
}

/* ------------------------------------------------------------------ */
/*  Hardhat config (re-export from hardhat template)                  */
/* ------------------------------------------------------------------ */
export { getHardhatConfig } from './hardhat';
