// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
}

contract ImpactBond1155 {
    struct Project {
        address issuer;
        string name;
        uint256 pricePerBond;
        uint256 totalSupply;
        uint256 sold;
        uint256 targetScoreBps;
        uint256 impactScoreBps;
        uint256 yieldBps;
        uint256 escrowed;
        bool verified;
        bool settled;
        bytes32 dataHash;
    }

    event TransferSingle(address indexed operator, address indexed from, address indexed to, uint256 id, uint256 value);
    event ApprovalForAll(address indexed account, address indexed operator, bool approved);
    event ProjectCreated(uint256 indexed projectId, address indexed issuer, string name);
    event BondPurchased(uint256 indexed projectId, address indexed buyer, uint256 amount, uint256 totalPaid);
    event ImpactVerified(uint256 indexed projectId, uint256 impactScoreBps, bytes32 dataHash);
    event PayoutDistributed(uint256 indexed projectId, uint256 totalPayout);

    IERC20 public immutable usdc;
    address public owner;
    address public impactOracle;
    address public settlementAccount;

    uint256 public nextProjectId;

    mapping(uint256 => Project) public projects;
    mapping(uint256 => mapping(address => uint256)) private balances;
    mapping(address => mapping(address => bool)) private operatorApprovals;
    mapping(uint256 => address[]) private projectInvestors;
    mapping(uint256 => mapping(address => bool)) private investorAdded;

    modifier onlyOwner() {
        require(msg.sender == owner, "NOT_OWNER");
        _;
    }

    modifier onlyImpactOracle() {
        require(msg.sender == impactOracle, "NOT_ORACLE");
        _;
    }

    modifier onlySettlement() {
        require(msg.sender == settlementAccount, "NOT_SETTLEMENT");
        _;
    }

    constructor(address usdcAddress) {
        usdc = IERC20(usdcAddress);
        owner = msg.sender;
    }

    function setImpactOracle(address oracle) external onlyOwner {
        impactOracle = oracle;
    }

    function setSettlementAccount(address account) external onlyOwner {
        settlementAccount = account;
    }

    function balanceOf(address account, uint256 id) external view returns (uint256) {
        return balances[id][account];
    }

    function isApprovedForAll(address account, address operator) external view returns (bool) {
        return operatorApprovals[account][operator];
    }

    function setApprovalForAll(address operator, bool approved) external {
        operatorApprovals[msg.sender][operator] = approved;
        emit ApprovalForAll(msg.sender, operator, approved);
    }

    function safeTransferFrom(address from, address to, uint256 id, uint256 value, bytes calldata) external {
        require(from == msg.sender || operatorApprovals[from][msg.sender], "NOT_AUTHORIZED");
        require(to != address(0), "INVALID_TO");
        require(balances[id][from] >= value, "INSUFFICIENT");
        balances[id][from] -= value;
        balances[id][to] += value;
        emit TransferSingle(msg.sender, from, to, id, value);
    }

    function createProject(
        string calldata name,
        uint256 pricePerBond,
        uint256 totalSupply,
        uint256 targetScoreBps,
        uint256 yieldBps
    ) external returns (uint256 projectId) {
        require(totalSupply > 0, "INVALID_SUPPLY");
        require(targetScoreBps <= 10000, "INVALID_TARGET");
        projectId = nextProjectId++;
        projects[projectId] = Project({
            issuer: msg.sender,
            name: name,
            pricePerBond: pricePerBond,
            totalSupply: totalSupply,
            sold: 0,
            targetScoreBps: targetScoreBps,
            impactScoreBps: 0,
            yieldBps: yieldBps,
            escrowed: 0,
            verified: false,
            settled: false,
            dataHash: bytes32(0)
        });
        emit ProjectCreated(projectId, msg.sender, name);
    }

    function buy(uint256 projectId, uint256 amount) external {
        Project storage project = projects[projectId];
        require(amount > 0, "INVALID_AMOUNT");
        require(project.sold + amount <= project.totalSupply, "SOLD_OUT");
        uint256 totalCost = amount * project.pricePerBond;
        require(usdc.transferFrom(msg.sender, address(this), totalCost), "TRANSFER_FAILED");
        project.sold += amount;
        project.escrowed += totalCost;
        _mint(msg.sender, projectId, amount);
        if (!investorAdded[projectId][msg.sender]) {
            investorAdded[projectId][msg.sender] = true;
            projectInvestors[projectId].push(msg.sender);
        }
        emit BondPurchased(projectId, msg.sender, amount, totalCost);
    }

    function fundYield(uint256 projectId, uint256 amount) external {
        Project storage project = projects[projectId];
        require(msg.sender == project.issuer, "NOT_ISSUER");
        require(usdc.transferFrom(msg.sender, address(this), amount), "TRANSFER_FAILED");
        project.escrowed += amount;
    }

    function markImpactVerified(uint256 projectId, uint256 impactScoreBps, bytes32 dataHash) external onlyImpactOracle {
        Project storage project = projects[projectId];
        require(!project.verified, "ALREADY_VERIFIED");
        project.verified = true;
        project.impactScoreBps = impactScoreBps;
        project.dataHash = dataHash;
        emit ImpactVerified(projectId, impactScoreBps, dataHash);
    }

    function distribute(uint256 projectId) external onlySettlement {
        Project storage project = projects[projectId];
        require(project.verified, "NOT_VERIFIED");
        require(!project.settled, "ALREADY_SETTLED");
        require(project.impactScoreBps >= project.targetScoreBps, "TARGET_NOT_MET");
        project.settled = true;
        uint256 payoutPerBond = project.pricePerBond + (project.pricePerBond * project.yieldBps) / 10000;
        uint256 totalPayout;
        address[] memory investors = projectInvestors[projectId];
        for (uint256 i = 0; i < investors.length; i++) {
            address investor = investors[i];
            uint256 balance = balances[projectId][investor];
            if (balance == 0) {
                continue;
            }
            uint256 payout = balance * payoutPerBond;
            totalPayout += payout;
            balances[projectId][investor] = 0;
            require(usdc.transfer(investor, payout), "PAYOUT_FAILED");
            emit TransferSingle(msg.sender, investor, address(0), projectId, balance);
        }
        require(project.escrowed >= totalPayout, "INSUFFICIENT_ESCROW");
        project.escrowed -= totalPayout;
        emit PayoutDistributed(projectId, totalPayout);
    }

    function _mint(address to, uint256 id, uint256 value) internal {
        require(to != address(0), "INVALID_TO");
        balances[id][to] += value;
        emit TransferSingle(msg.sender, address(0), to, id, value);
    }
}
