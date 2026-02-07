// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Test.sol";
import "../src/EligibilityRegistry.sol";

contract EligibilityRegistryTest is Test {
    EligibilityRegistry internal registry;
    address internal oracle = address(0x1234);
    address internal investor = address(0xBEEF);

    function setUp() public {
        registry = new EligibilityRegistry();
        registry.setOracle(oracle);
    }

    function testEligibilityFlow() public {
        vm.prank(oracle);
        registry.setEligibility(investor, block.timestamp + 1 days, true);
        bool eligible = registry.isEligible(investor);
        assertTrue(eligible);
    }
}
