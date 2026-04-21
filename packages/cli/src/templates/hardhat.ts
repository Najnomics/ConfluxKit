import { Feature } from '../generator';

/* ------------------------------------------------------------------ */
/*  package.json                                                      */
/* ------------------------------------------------------------------ */
export function getPackageJson(name: string, features: Feature[]): string {
  const deps: Record<string, string> = {
    dotenv: '^16.4.0',
  };
  const devDeps: Record<string, string> = {
    '@nomicfoundation/hardhat-toolbox': '^5.0.0',
    hardhat: '^2.22.0',
    typescript: '^5.5.0',
    '@types/node': '^20.0.0',
    'ts-node': '^10.9.0',
  };

  if (features.includes('gas-sponsorship')) {
    deps['@openzeppelin/contracts'] = '^5.0.0';
  }
  if (features.includes('dforce')) {
    deps['@openzeppelin/contracts'] = '^5.0.0';
  }
  if (features.includes('usdt0')) {
    deps['@openzeppelin/contracts'] = '^5.0.0';
  }

  const pkg = {
    name,
    version: '0.1.0',
    description: `${name} — Conflux eSpace project`,
    scripts: {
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
/*  hardhat.config.ts                                                 */
/* ------------------------------------------------------------------ */
export function getHardhatConfig(): string {
  return `import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import * as dotenv from "dotenv";

dotenv.config();

const PRIVATE_KEY = process.env.PRIVATE_KEY || "0x" + "0".repeat(64);

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: { enabled: true, runs: 200 },
      evmVersion: "paris",
    },
  },
  networks: {
    confluxEspace: {
      url: process.env.CONFLUX_ESPACE_RPC_URL || "https://evm.confluxrpc.com",
      chainId: 1030,
      accounts: [PRIVATE_KEY],
    },
    confluxEspaceTestnet: {
      url: process.env.CONFLUX_ESPACE_TESTNET_RPC_URL || "https://evmtestnet.confluxrpc.com",
      chainId: 71,
      accounts: [PRIVATE_KEY],
    },
  },
  etherscan: {
    apiKey: {
      confluxEspace: process.env.CONFLUXSCAN_API_KEY || "",
    },
    customChains: [
      {
        network: "confluxEspace",
        chainId: 1030,
        urls: {
          apiURL: "https://evmapi.confluxscan.io/api",
          browserURL: "https://evm.confluxscan.io",
        },
      },
    ],
  },
};

export default config;
`;
}

/* ------------------------------------------------------------------ */
/*  Example Contract — SponsorManager.sol                             */
/* ------------------------------------------------------------------ */
export function getExampleContract(): string {
  return `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title SponsorManager
 * @notice Example contract for Conflux eSpace gas sponsorship.
 *         The ConfluxSponsor precompile (0x0888...0001) lets sponsors
 *         pay gas fees on behalf of users.
 */
contract SponsorManager {
    /// @notice Address of the Conflux Sponsor precompile on eSpace
    address public constant SPONSOR_PRECOMPILE = 0x0888000000000000000000000000000000000001;

    address public owner;
    mapping(address => bool) public whitelisted;

    event Whitelisted(address indexed account, bool status);
    event Sponsored(address indexed sponsor, uint256 amount);

    modifier onlyOwner() {
        require(msg.sender == owner, "SponsorManager: not owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /// @notice Whitelist an address for gas sponsorship
    function setWhitelist(address account, bool status) external onlyOwner {
        whitelisted[account] = status;
        emit Whitelisted(account, status);
    }

    /// @notice Deposit CFX to sponsor gas for whitelisted users
    function depositSponsorship() external payable {
        require(msg.value > 0, "SponsorManager: zero value");
        emit Sponsored(msg.sender, msg.value);
    }

    /// @notice Check if an account is whitelisted
    function isWhitelisted(address account) external view returns (bool) {
        return whitelisted[account];
    }

    /// @notice Get the contract's CFX balance (available for sponsorship)
    function sponsorBalance() external view returns (uint256) {
        return address(this).balance;
    }
}
`;
}

/* ------------------------------------------------------------------ */
/*  Deploy script                                                     */
/* ------------------------------------------------------------------ */
export function getDeployScript(): string {
  return `import { ethers } from "hardhat";

async function main() {
  console.log("Deploying SponsorManager to Conflux eSpace...");

  const SponsorManager = await ethers.getContractFactory("SponsorManager");
  const sponsor = await SponsorManager.deploy();
  await sponsor.waitForDeployment();

  const address = await sponsor.getAddress();
  console.log(\`SponsorManager deployed to: \${address}\`);
  console.log(\`Verify: npx hardhat verify --network confluxEspace \${address}\`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
`;
}

/* ------------------------------------------------------------------ */
/*  Test                                                              */
/* ------------------------------------------------------------------ */
export function getTestFile(): string {
  return `import { expect } from "chai";
import { ethers } from "hardhat";
import { SponsorManager } from "../typechain-types";

describe("SponsorManager", function () {
  let sponsor: SponsorManager;
  let owner: any;
  let user: any;

  beforeEach(async function () {
    [owner, user] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("SponsorManager");
    sponsor = await Factory.deploy();
    await sponsor.waitForDeployment();
  });

  describe("Deployment", function () {
    it("should set the deployer as owner", async function () {
      expect(await sponsor.owner()).to.equal(owner.address);
    });
  });

  describe("Whitelist", function () {
    it("should whitelist an address", async function () {
      await sponsor.setWhitelist(user.address, true);
      expect(await sponsor.isWhitelisted(user.address)).to.be.true;
    });

    it("should reject non-owner whitelist calls", async function () {
      await expect(
        sponsor.connect(user).setWhitelist(user.address, true)
      ).to.be.revertedWith("SponsorManager: not owner");
    });

    it("should emit Whitelisted event", async function () {
      await expect(sponsor.setWhitelist(user.address, true))
        .to.emit(sponsor, "Whitelisted")
        .withArgs(user.address, true);
    });
  });

  describe("Sponsorship", function () {
    it("should accept CFX deposits", async function () {
      const amount = ethers.parseEther("1.0");
      await sponsor.depositSponsorship({ value: amount });
      expect(await sponsor.sponsorBalance()).to.equal(amount);
    });

    it("should reject zero deposits", async function () {
      await expect(
        sponsor.depositSponsorship({ value: 0 })
      ).to.be.revertedWith("SponsorManager: zero value");
    });

    it("should emit Sponsored event", async function () {
      const amount = ethers.parseEther("0.5");
      await expect(sponsor.depositSponsorship({ value: amount }))
        .to.emit(sponsor, "Sponsored")
        .withArgs(owner.address, amount);
    });
  });
});
`;
}
