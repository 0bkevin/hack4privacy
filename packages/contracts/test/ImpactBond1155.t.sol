// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Test.sol";
import "../src/ImpactBond1155.sol";

contract MockUSDC {
    string public name = "MockUSDC";
    string public symbol = "mUSDC";
    uint8 public decimals = 6;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
    }

    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        return true;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        require(balanceOf[msg.sender] >= amount, "BAL_LOW");
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        require(balanceOf[from] >= amount, "BAL_LOW");
        uint256 current = allowance[from][msg.sender];
        require(current >= amount, "ALLOW_LOW");
        allowance[from][msg.sender] = current - amount;
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        return true;
    }
}

contract ImpactBond1155Test is Test {
    MockUSDC internal usdc;
    ImpactBond1155 internal bond;
    address internal issuer = address(0xBEEF);
    address internal investor = address(0xCAFE);

    function setUp() public {
        usdc = new MockUSDC();
        bond = new ImpactBond1155(address(usdc));
        bond.setImpactOracle(address(this));
        bond.setSettlementAccount(address(this));

        usdc.mint(issuer, 2_000_000); // 2 USDC with 6 decimals
        usdc.mint(investor, 2_000_000);
    }

    function testProjectLifecycle() public {
        vm.prank(issuer);
        uint256 projectId = bond.createProject("Health Bond", 1_000_000, 10, 9000, 500);

        vm.prank(investor);
        usdc.approve(address(bond), 1_000_000);
        vm.prank(investor);
        bond.buy(projectId, 1);

        vm.prank(issuer);
        usdc.approve(address(bond), 50_000);
        vm.prank(issuer);
        bond.fundYield(projectId, 50_000);

        bond.markImpactVerified(projectId, 9500, bytes32("proof"));
        bond.distribute(projectId);

        assertEq(usdc.balanceOf(investor), 2_000_000 - 1_000_000 + 1_050_000);
    }
}
