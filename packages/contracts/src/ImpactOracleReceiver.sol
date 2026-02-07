// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IImpactBond1155OracleTarget {
    function markImpactVerified(uint256 projectId, uint256 impactScoreBps, bytes32 dataHash) external;
}

contract ImpactOracleReceiver {
    address public immutable iexecHub;
    IImpactBond1155OracleTarget public immutable bond;

    event CallbackReceived(bytes32 indexed taskId, uint256 projectId, uint256 impactScoreBps, bytes32 dataHash);

    constructor(address iexecHubAddress, address bondAddress) {
        iexecHub = iexecHubAddress;
        bond = IImpactBond1155OracleTarget(bondAddress);
    }

    function receiveResult(bytes32 taskId, bytes calldata callbackData) external {
        require(msg.sender == iexecHub, "NOT_IEXEC_HUB");
        (uint256 projectId, uint256 impactScoreBps, bytes32 dataHash) = abi.decode(
            callbackData,
            (uint256, uint256, bytes32)
        );
        bond.markImpactVerified(projectId, impactScoreBps, dataHash);
        emit CallbackReceived(taskId, projectId, impactScoreBps, dataHash);
    }
}
