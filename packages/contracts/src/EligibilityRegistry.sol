// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract EligibilityRegistry {
    struct Eligibility {
        uint256 validUntil;
        bool eligible;
    }

    address public owner;
    address public oracle;

    mapping(address => Eligibility) private eligibility;

    event EligibilityUpdated(address indexed investor, bool eligible, uint256 validUntil);

    modifier onlyOwner() {
        require(msg.sender == owner, "NOT_OWNER");
        _;
    }

    modifier onlyOracle() {
        require(msg.sender == oracle, "NOT_ORACLE");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function setOracle(address oracleAddress) external onlyOwner {
        oracle = oracleAddress;
    }

    function setEligibility(address investor, uint256 validUntil, bool isEligible) external onlyOracle {
        eligibility[investor] = Eligibility({ validUntil: validUntil, eligible: isEligible });
        emit EligibilityUpdated(investor, isEligible, validUntil);
    }

    function isEligible(address investor) external view returns (bool) {
        Eligibility memory status = eligibility[investor];
        return status.eligible && status.validUntil >= block.timestamp;
    }
}
