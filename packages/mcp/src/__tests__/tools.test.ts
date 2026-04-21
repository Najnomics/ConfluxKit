import { getContractAddress } from "../tools/get-contract-address";
import { getContractAbi } from "../tools/get-contract-abi";
import { getGasSponsorshipSetup } from "../tools/get-gas-sponsorship-setup";
import { getPythFeedId } from "../tools/get-pyth-feed-id";
import { scaffoldProject } from "../tools/scaffold-project";
import { getDeployScript } from "../tools/get-deploy-script";
import { explainPattern } from "../tools/explain-pattern";
import { getStakingApy } from "../tools/get-staking-apy";

describe("get_contract_address", () => {
  it("returns correct mainnet address for SponsorWhitelistControl", () => {
    const result = getContractAddress({ name: "SponsorWhitelistControl" });
    expect(result.found).toBe(true);
    expect(result.address).toBe("0x0888000000000000000000000000000000000001");
    expect(result.network).toBe("mainnet");
  });

  it("returns correct testnet address for WCFX", () => {
    const result = getContractAddress({ name: "WCFX", network: "testnet" });
    expect(result.found).toBe(true);
    expect(result.address).toBe("0x2ed3dddae5b2F321AF0806181FBFA6D049Be47d8");
  });

  it("performs case-insensitive lookup", () => {
    const result = getContractAddress({ name: "wcfx" });
    expect(result.found).toBe(true);
    expect(result.name).toBe("WCFX");
  });

  it("returns available contracts when not found", () => {
    const result = getContractAddress({ name: "NonExistent" });
    expect(result.found).toBe(false);
    expect(result.availableContracts).toBeDefined();
    expect(result.availableContracts!.length).toBeGreaterThan(0);
  });
});

describe("get_contract_abi", () => {
  it("returns ABI for SponsorWhitelistControl", () => {
    const result = getContractAbi({ name: "SponsorWhitelistControl" });
    expect(result.found).toBe(true);
    expect(Array.isArray(result.abi)).toBe(true);
    expect(result.abi!.length).toBeGreaterThan(0);
  });

  it("returns ABI for ERC20", () => {
    const result = getContractAbi({ name: "ERC20" });
    expect(result.found).toBe(true);
    const names = result.abi!.map((item) => (item as { name?: string }).name);
    expect(names).toContain("transfer");
    expect(names).toContain("balanceOf");
    expect(names).toContain("approve");
  });

  it("returns ABI for Staking", () => {
    const result = getContractAbi({ name: "Staking" });
    expect(result.found).toBe(true);
    const names = result.abi!.map((item) => (item as { name?: string }).name);
    expect(names).toContain("deposit");
    expect(names).toContain("withdraw");
    expect(names).toContain("getStakingBalance");
  });

  it("lists available ABIs when not found", () => {
    const result = getContractAbi({ name: "Unknown" });
    expect(result.found).toBe(false);
    expect(result.availableAbis).toContain("ERC20");
    expect(result.availableAbis).toContain("Staking");
  });
});

describe("get_gas_sponsorship_setup", () => {
  it("generates a script containing the target contract address", () => {
    const result = getGasSponsorshipSetup({
      contractAddress: "0xABCDEF1234567890ABCDEF1234567890ABCDEF12",
    });
    expect(result.script).toContain("0xABCDEF1234567890ABCDEF1234567890ABCDEF12");
    expect(result.sponsorAddress).toBe("0x0888000000000000000000000000000000000001");
  });

  it("includes the sponsor built-in address", () => {
    const result = getGasSponsorshipSetup({
      contractAddress: "0x0000000000000000000000000000000000000001",
    });
    expect(result.script).toContain("0x0888000000000000000000000000000000000001");
  });

  it("respects custom gas fund amount", () => {
    const result = getGasSponsorshipSetup({
      contractAddress: "0x1111111111111111111111111111111111111111",
      gasFundCfx: "20",
    });
    expect(result.script).toContain("20");
  });

  it("uses testnet when specified", () => {
    const result = getGasSponsorshipSetup({
      contractAddress: "0x1111111111111111111111111111111111111111",
      network: "testnet",
    });
    expect(result.network).toBe("testnet");
  });
});

describe("get_pyth_feed_id", () => {
  it("returns CFX/USD feed ID", () => {
    const result = getPythFeedId({ pair: "CFX/USD" });
    expect(result.found).toBe(true);
    expect(result.feed!.id).toBe(
      "0x8879170230c9603342f3837cf9a8e76c61791198fb1271bb2552c9af7b33c933"
    );
  });

  it("returns ETH/USD feed ID", () => {
    const result = getPythFeedId({ pair: "ETH/USD" });
    expect(result.found).toBe(true);
    expect(result.feed!.id).toMatch(/^0x[0-9a-f]{64}$/);
  });

  it("is case-insensitive", () => {
    const result = getPythFeedId({ pair: "btc/usd" });
    expect(result.found).toBe(true);
    expect(result.feed!.description).toContain("Bitcoin");
  });

  it("lists available feeds for unknown pairs", () => {
    const result = getPythFeedId({ pair: "DOGE/USD" });
    expect(result.found).toBe(false);
    expect(result.availableFeeds).toContain("CFX/USD");
    expect(result.availableFeeds).toContain("ETH/USD");
  });
});

describe("scaffold_conflux_project", () => {
  it("returns hardhat template", () => {
    const result = scaffoldProject({ template: "hardhat" });
    expect(result.found).toBe(true);
    expect(result.template!.name).toBe("hardhat");
    expect(result.template!.files.length).toBeGreaterThan(0);
    const paths = result.template!.files.map((f) => f.path);
    expect(paths).toContain("hardhat.config.ts");
  });

  it("returns foundry template", () => {
    const result = scaffoldProject({ template: "foundry" });
    expect(result.found).toBe(true);
    expect(result.template!.name).toBe("foundry");
    const paths = result.template!.files.map((f) => f.path);
    expect(paths).toContain("foundry.toml");
  });

  it("returns fullstack template", () => {
    const result = scaffoldProject({ template: "fullstack" });
    expect(result.found).toBe(true);
    const paths = result.template!.files.map((f) => f.path);
    expect(paths).toContain("packages/web/src/lib/wagmi.ts");
  });

  it("returns ai-agent template", () => {
    const result = scaffoldProject({ template: "ai-agent" });
    expect(result.found).toBe(true);
    expect(result.template!.name).toBe("ai-agent");
  });

  it("lists templates for unknown name", () => {
    const result = scaffoldProject({ template: "unknown" });
    expect(result.found).toBe(false);
    expect(result.availableTemplates).toContain("hardhat");
    expect(result.availableTemplates).toContain("foundry");
  });
});

describe("get_deploy_script", () => {
  it("generates erc20 deploy script for mainnet", () => {
    const result = getDeployScript({ contractType: "erc20", network: "mainnet" });
    expect(result.found).toBe(true);
    expect(result.script).toContain("chain 1030");
  });

  it("generates sponsored deploy script for testnet", () => {
    const result = getDeployScript({ contractType: "sponsored", network: "testnet" });
    expect(result.found).toBe(true);
    expect(result.script).toContain("testnet");
    expect(result.script).toContain("0x0888000000000000000000000000000000000001");
  });

  it("generates pyth-consumer script", () => {
    const result = getDeployScript({ contractType: "pyth-consumer" });
    expect(result.found).toBe(true);
    expect(result.script).toContain("PYTH_ORACLE");
  });

  it("lists types for unknown contract type", () => {
    const result = getDeployScript({ contractType: "nope" });
    expect(result.found).toBe(false);
    expect(result.availableTypes).toContain("erc20");
    expect(result.availableTypes).toContain("sponsored");
  });
});

describe("explain_conflux_pattern", () => {
  it("explains gas_sponsorship", () => {
    const result = explainPattern({ pattern: "gas_sponsorship" });
    expect(result.found).toBe(true);
    expect(result.info!.explanation).toContain("SponsorWhitelistControl");
    expect(result.info!.codeExample).toBeDefined();
  });

  it("explains tree_graph", () => {
    const result = explainPattern({ pattern: "tree_graph" });
    expect(result.found).toBe(true);
    expect(result.info!.explanation).toContain("pivot");
  });

  it("explains dual_space", () => {
    const result = explainPattern({ pattern: "dual_space" });
    expect(result.found).toBe(true);
    expect(result.info!.explanation).toContain("eSpace");
    expect(result.info!.explanation).toContain("Core Space");
  });

  it("normalises pattern keys (hyphen to underscore)", () => {
    const result = explainPattern({ pattern: "gas-sponsorship" });
    expect(result.found).toBe(true);
  });

  it("lists patterns for unknown key", () => {
    const result = explainPattern({ pattern: "nonexistent" });
    expect(result.found).toBe(false);
    expect(result.availablePatterns).toContain("gas_sponsorship");
    expect(result.availablePatterns).toContain("dual_space");
  });
});

describe("get_staking_apy", () => {
  it("returns staking info for mainnet", () => {
    const result = getStakingApy({});
    expect(result.network).toBe("mainnet");
    expect(result.stakingContractAddress).toBe(
      "0x0888000000000000000000000000000000000002"
    );
    expect(result.estimatedApy).toContain("%");
    expect(result.howToStake).toContain("deposit");
  });

  it("returns staking info for testnet", () => {
    const result = getStakingApy({ network: "testnet" });
    expect(result.network).toBe("testnet");
    expect(result.howToStake).toContain("evmtestnet");
  });
});
