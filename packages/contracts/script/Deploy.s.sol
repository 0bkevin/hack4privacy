// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Script.sol";
import "../src/ImpactBond1155.sol";
import "../src/ImpactOracleReceiver.sol";
import "../src/EligibilityRegistry.sol";
import "../src/EligibilityOracleReceiver.sol";

contract DeployRhizome is Script {
    function run() external {
        address usdc = vm.envAddress("USDC_ADDRESS");
        address iexecHub = vm.envAddress("IEXEC_HUB");
        vm.startBroadcast();
        ImpactBond1155 bond = new ImpactBond1155(usdc);
        ImpactOracleReceiver impactOracle = new ImpactOracleReceiver(iexecHub, address(bond));
        bond.setImpactOracle(address(impactOracle));

        EligibilityRegistry registry = new EligibilityRegistry();
        EligibilityOracleReceiver eligibilityOracle = new EligibilityOracleReceiver(iexecHub, address(registry));
        registry.setOracle(address(eligibilityOracle));

        vm.stopBroadcast();
    }
}
