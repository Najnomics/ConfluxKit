/* ------------------------------------------------------------------ */
/*  foundry.toml                                                      */
/* ------------------------------------------------------------------ */
export function getFoundryToml(): string {
  return `[profile.default]
src = "src"
out = "out"
libs = ["lib"]
solc_version = "0.8.24"
optimizer = true
optimizer_runs = 200
evm_version = "paris"

[rpc_endpoints]
conflux_espace = "https://evm.confluxrpc.com"
conflux_espace_testnet = "https://evmtestnet.confluxrpc.com"

[etherscan]
conflux_espace = { key = "\${CONFLUXSCAN_API_KEY}", url = "https://evmapi.confluxscan.io/api" }
`;
}

/* ------------------------------------------------------------------ */
/*  src/SponsorManager.sol                                            */
/* ------------------------------------------------------------------ */
export function getContract(): string {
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
/*  script/Deploy.s.sol                                               */
/* ------------------------------------------------------------------ */
export function getDeployScript(): string {
  return `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Script.sol";
import "../src/SponsorManager.sol";

contract DeployScript is Script {
    function run() external {
        uint256 deployerKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerKey);

        SponsorManager sponsor = new SponsorManager();
        console.log("SponsorManager deployed to:", address(sponsor));

        vm.stopBroadcast();
    }
}
`;
}

/* ------------------------------------------------------------------ */
/*  test/SponsorManager.t.sol                                         */
/* ------------------------------------------------------------------ */
export function getTestFile(): string {
  return `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Test.sol";
import "../src/SponsorManager.sol";

contract SponsorManagerTest is Test {
    SponsorManager public sponsor;
    address public owner;
    address public user;

    function setUp() public {
        owner = address(this);
        user = makeAddr("user");
        sponsor = new SponsorManager();
    }

    function test_OwnerIsDeployer() public view {
        assertEq(sponsor.owner(), owner);
    }

    function test_WhitelistUser() public {
        sponsor.setWhitelist(user, true);
        assertTrue(sponsor.isWhitelisted(user));
    }

    function test_RevertNonOwnerWhitelist() public {
        vm.prank(user);
        vm.expectRevert("SponsorManager: not owner");
        sponsor.setWhitelist(user, true);
    }

    function test_DepositSponsorship() public {
        sponsor.depositSponsorship{value: 1 ether}();
        assertEq(sponsor.sponsorBalance(), 1 ether);
    }

    function test_RevertZeroDeposit() public {
        vm.expectRevert("SponsorManager: zero value");
        sponsor.depositSponsorship{value: 0}();
    }

    function testFuzz_Deposit(uint96 amount) public {
        vm.assume(amount > 0);
        vm.deal(address(this), uint256(amount));
        sponsor.depositSponsorship{value: amount}();
        assertEq(sponsor.sponsorBalance(), amount);
    }
}
`;
}
