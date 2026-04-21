import addresses from "../registry/addresses.json";

type Network = "mainnet" | "testnet";

interface GetStakingApyParams {
  network?: Network;
}

interface GetStakingApyResult {
  network: Network;
  stakingContractAddress: string;
  estimatedApy: string;
  description: string;
  howToStake: string;
}

export function getStakingApy(
  params: GetStakingApyParams
): GetStakingApyResult {
  const network: Network = params.network ?? "mainnet";
  const stakingAddr =
    addresses[network]?.Staking ??
    "0x0888000000000000000000000000000000000002";

  return {
    network,
    stakingContractAddress: stakingAddr,
    estimatedApy: "~4-5% (variable, determined by protocol-level PoS rewards)",
    description: `Conflux PoS staking is available through the built-in Staking contract
at ${stakingAddr}. By staking CFX, users earn PoS rewards and gain
voting power for on-chain governance.

Key details:
- Minimum stake: 1 CFX
- Staking is non-custodial: the built-in contract holds the funds.
- Rewards accrue per-epoch and are auto-compounded into the staking balance.
- Unstaking has a ~14 day locking period before funds can be withdrawn.
- APY varies based on total network stake and epoch rewards.`,
    howToStake: `// Stake CFX using ethers.js
import { ethers } from "ethers";

const STAKING = "0x0888000000000000000000000000000000000002";
const ABI = [
  "function deposit(uint256 amount)",
  "function withdraw(uint256 amount)",
  "function getStakingBalance(address user) view returns (uint256)",
];

const provider = new ethers.JsonRpcProvider("${
      network === "mainnet"
        ? "https://evm.confluxrpc.com"
        : "https://evmtestnet.confluxrpc.com"
    }");
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY!, provider);
const staking = new ethers.Contract(STAKING, ABI, wallet);

// Deposit 100 CFX
await staking.deposit(ethers.parseEther("100"));

// Check balance
const balance = await staking.getStakingBalance(wallet.address);
console.log("Staked:", ethers.formatEther(balance), "CFX");`,
  };
}
