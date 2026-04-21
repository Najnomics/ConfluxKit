/**
 * Deploy script templates for Conflux eSpace contracts.
 *
 * Each template is parameterised by network (mainnet / testnet) and contract
 * type.  The returned string is a ready-to-use deploy script.
 */

export type ContractType =
  | "erc20"
  | "greeter"
  | "sponsored"
  | "staking-integration"
  | "pyth-consumer";

export type Network = "mainnet" | "testnet";

interface DeployScriptParams {
  contractType: ContractType;
  network: Network;
}

// ── Helpers ────────────────────────────────────────────────────────────────

function rpcUrl(network: Network): string {
  return network === "mainnet"
    ? "https://evm.confluxrpc.com"
    : "https://evmtestnet.confluxrpc.com";
}

function chainId(network: Network): number {
  return network === "mainnet" ? 1030 : 71;
}

// ── Script generators ──────────────────────────────────────────────────────

function erc20Script(network: Network): string {
  return `// Deploy an ERC-20 token to Conflux eSpace ${network}
// Run:  npx hardhat run scripts/deploy.ts --network confluxESpace${network === "testnet" ? "Testnet" : ""}

import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with:", deployer.address);
  console.log("Network: Conflux eSpace ${network} (chain ${chainId(network)})");
  console.log("RPC: ${rpcUrl(network)}");

  const Token = await ethers.getContractFactory("MyToken");
  const token = await Token.deploy("My Token", "MTK", ethers.parseEther("1000000"));
  await token.waitForDeployment();

  console.log("Token deployed to:", await token.getAddress());
}

main().catch((err) => { console.error(err); process.exit(1); });
`;
}

function greeterScript(network: Network): string {
  return `// Deploy the Greeter contract to Conflux eSpace ${network}
import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying Greeter with:", deployer.address);
  console.log("Network: Conflux eSpace ${network} (chain ${chainId(network)})");

  const Greeter = await ethers.getContractFactory("Greeter");
  const greeter = await Greeter.deploy();
  await greeter.waitForDeployment();

  console.log("Greeter deployed to:", await greeter.getAddress());
}

main().catch((err) => { console.error(err); process.exit(1); });
`;
}

function sponsoredScript(network: Network): string {
  return `// Deploy a gas-sponsored contract to Conflux eSpace ${network}
// After deployment the script sets up sponsorship so users pay zero gas.
import { ethers } from "hardhat";

const SPONSOR_ADDR = "0x0888000000000000000000000000000000000001";

const SPONSOR_ABI = [
  "function setSponsorForGas(address contractAddr, uint256 upperBound) payable",
  "function setSponsorForCollateral(address contractAddr) payable",
  "function addPrivilege(address[] calldata) external",
];

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying sponsored contract with:", deployer.address);
  console.log("Network: Conflux eSpace ${network} (chain ${chainId(network)})");

  // 1. Deploy your contract
  const Greeter = await ethers.getContractFactory("Greeter");
  const greeter = await Greeter.deploy();
  await greeter.waitForDeployment();
  const greeterAddr = await greeter.getAddress();
  console.log("Greeter deployed to:", greeterAddr);

  // 2. Whitelist all users (zero-address wildcard)
  const zeroAddr = ethers.ZeroAddress;
  await greeter.addPrivilege([zeroAddr]);
  console.log("All users whitelisted");

  // 3. Fund gas sponsorship
  const sponsor = new ethers.Contract(SPONSOR_ADDR, SPONSOR_ABI, deployer);
  const upperBound = ethers.parseUnits("10", "gwei"); // max gas cost per tx
  await sponsor.setSponsorForGas(greeterAddr, upperBound, {
    value: ethers.parseEther("5"),
  });
  console.log("Gas sponsorship funded with 5 CFX");

  // 4. Fund collateral sponsorship
  await sponsor.setSponsorForCollateral(greeterAddr, {
    value: ethers.parseEther("10"),
  });
  console.log("Collateral sponsorship funded with 10 CFX");
}

main().catch((err) => { console.error(err); process.exit(1); });
`;
}

function stakingIntegrationScript(network: Network): string {
  return `// Deploy a contract that integrates with Conflux PoS staking
import { ethers } from "hardhat";

const STAKING_ADDR = "0x0888000000000000000000000000000000000002";
const STAKING_ABI = [
  "function deposit(uint256 amount)",
  "function withdraw(uint256 amount)",
  "function getStakingBalance(address user) view returns (uint256)",
];

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying StakingVault with:", deployer.address);
  console.log("Network: Conflux eSpace ${network} (chain ${chainId(network)})");

  const Vault = await ethers.getContractFactory("StakingVault");
  const vault = await Vault.deploy(STAKING_ADDR);
  await vault.waitForDeployment();
  console.log("StakingVault deployed to:", await vault.getAddress());
}

main().catch((err) => { console.error(err); process.exit(1); });
`;
}

function pythConsumerScript(network: Network): string {
  const pythAddr =
    network === "mainnet"
      ? "0xff1a0f4744e8582DF1aE09D5611b887B6a12925C"
      : "0xDd24F84d36BF92C65F92307595335bdFab5Bbd21";

  return `// Deploy a Pyth oracle consumer to Conflux eSpace ${network}
import { ethers } from "hardhat";

const PYTH_ORACLE = "${pythAddr}";
const CFX_USD_FEED = "0x8879170230c9603342f3837cf9a8e76c61791198fb1271bb2552c9af7b33c933";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying PriceConsumer with:", deployer.address);
  console.log("Network: Conflux eSpace ${network} (chain ${chainId(network)})");

  const Consumer = await ethers.getContractFactory("PriceConsumer");
  const consumer = await Consumer.deploy(PYTH_ORACLE, CFX_USD_FEED);
  await consumer.waitForDeployment();
  console.log("PriceConsumer deployed to:", await consumer.getAddress());
}

main().catch((err) => { console.error(err); process.exit(1); });
`;
}

// ── Public API ─────────────────────────────────────────────────────────────

const GENERATORS: Record<ContractType, (n: Network) => string> = {
  erc20: erc20Script,
  greeter: greeterScript,
  sponsored: sponsoredScript,
  "staking-integration": stakingIntegrationScript,
  "pyth-consumer": pythConsumerScript,
};

/**
 * Generate a deploy script for the given contract type and network.
 * Returns undefined when contractType is unknown.
 */
export function getDeployScript(
  params: DeployScriptParams
): string | undefined {
  const gen = GENERATORS[params.contractType];
  if (!gen) return undefined;
  return gen(params.network);
}

/** List all available contract types for deploy scripts. */
export function listContractTypes(): ContractType[] {
  return Object.keys(GENERATORS) as ContractType[];
}
