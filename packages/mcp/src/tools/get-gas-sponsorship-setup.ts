import addresses from "../registry/addresses.json";

type Network = "mainnet" | "testnet";

interface GetGasSponsorshipSetupParams {
  contractAddress: string;
  network?: Network;
  gasFundCfx?: string;
  collateralFundCfx?: string;
  whitelistAll?: boolean;
}

interface GetGasSponsorshipSetupResult {
  network: Network;
  sponsorAddress: string;
  script: string;
}

export function getGasSponsorshipSetup(
  params: GetGasSponsorshipSetupParams
): GetGasSponsorshipSetupResult {
  const network: Network = params.network ?? "mainnet";
  const gasFund = params.gasFundCfx ?? "5";
  const collateralFund = params.collateralFundCfx ?? "10";
  const whitelistAll = params.whitelistAll !== false;

  const sponsorAddr =
    addresses[network]?.SponsorWhitelistControl ??
    "0x0888000000000000000000000000000000000001";

  const script = `// Gas Sponsorship Setup for Conflux eSpace (${network})
// This script funds gas & collateral sponsorship and whitelists users.

import { ethers } from "hardhat";

const SPONSOR_ADDR = "${sponsorAddr}";
const TARGET_CONTRACT = "${params.contractAddress}";

const SPONSOR_ABI = [
  "function setSponsorForGas(address contractAddr, uint256 upperBound) payable",
  "function setSponsorForCollateral(address contractAddr) payable",
  "function addPrivilege(address[] calldata) external",
];

async function main() {
  const [deployer] = await ethers.getSigners();
  const sponsor = new ethers.Contract(SPONSOR_ADDR, SPONSOR_ABI, deployer);

  console.log("Setting up gas sponsorship for:", TARGET_CONTRACT);
  console.log("Sponsor:", deployer.address);

  // 1. Fund gas sponsorship (${gasFund} CFX)
  const upperBound = ethers.parseUnits("10", "gwei");
  const gasTx = await sponsor.setSponsorForGas(TARGET_CONTRACT, upperBound, {
    value: ethers.parseEther("${gasFund}"),
  });
  await gasTx.wait();
  console.log("Gas sponsorship funded with ${gasFund} CFX");

  // 2. Fund collateral sponsorship (${collateralFund} CFX)
  const colTx = await sponsor.setSponsorForCollateral(TARGET_CONTRACT, {
    value: ethers.parseEther("${collateralFund}"),
  });
  await colTx.wait();
  console.log("Collateral sponsorship funded with ${collateralFund} CFX");
${
  whitelistAll
    ? `
  // 3. Whitelist all users (zero-address = everyone)
  const targetContract = await ethers.getContractAt("IPrivilegeControl", TARGET_CONTRACT);
  await targetContract.addPrivilege([ethers.ZeroAddress]);
  console.log("All users whitelisted (zero-address wildcard)");
`
    : `
  // 3. Whitelist specific users
  // const targetContract = await ethers.getContractAt("IPrivilegeControl", TARGET_CONTRACT);
  // await targetContract.addPrivilege(["0xUSER1", "0xUSER2"]);
`
}
  console.log("Sponsorship setup complete!");
}

main().catch((err) => { console.error(err); process.exit(1); });
`;

  return { network, sponsorAddress: sponsorAddr, script };
}
