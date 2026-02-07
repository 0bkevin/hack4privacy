// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IEligibilityRegistry {
    function setEligibility(address investor, uint256 validUntil, bool eligible) external;
}

contract EligibilityOracleReceiver {
    address public immutable iexecHub;
    IEligibilityRegistry public immutable registry;

    event EligibilityCallback(bytes32 indexed taskId, address investor, bool eligible, uint256 validUntil);

    constructor(address iexecHubAddress, address registryAddress) {
        iexecHub = iexecHubAddress;
        registry = IEligibilityRegistry(registryAddress);
    }

    function receiveResult(bytes32 taskId, bytes calldata callbackData) external {
        require(msg.sender == iexecHub, "NOT_IEXEC_HUB");
        (address investor, uint256 validUntil, bool eligible) = abi.decode(callbackData, (address, uint256, bool));
        registry.setEligibility(investor, validUntil, eligible);
        emit EligibilityCallback(taskId, investor, eligible, validUntil);
    }
}
