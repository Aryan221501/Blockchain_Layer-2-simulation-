// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

interface IERC20 {
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function transfer(address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

contract L2Bridge {
    IERC20 public token;
    address public operator;
    
    // State commitments
    mapping(uint256 => bytes32) public stateRoots;
    uint256 public currentBatch;
    
    // Deposits and withdrawals
    mapping(address => uint256) public deposits;
    mapping(bytes32 => bool) public processedWithdrawals;
    
    // Challenge period
    uint256 public constant CHALLENGE_PERIOD = 7 days;
    mapping(uint256 => uint256) public batchTimestamps;
    
    event Deposit(address indexed user, uint256 amount);
    event BatchSubmitted(uint256 indexed batchId, bytes32 stateRoot);
    event WithdrawalRequested(address indexed user, uint256 amount, bytes32 withdrawalHash);
    event WithdrawalProcessed(address indexed user, uint256 amount);
    
    modifier onlyOperator() {
        require(msg.sender == operator, "Only operator");
        _;
    }
    
    constructor(address _token) {
        token = IERC20(_token);
        operator = msg.sender;
    }
    
    function deposit(uint256 amount) external {
        require(amount > 0, "Amount must be positive");
        require(token.transferFrom(msg.sender, address(this), amount), "Transfer failed");
        
        deposits[msg.sender] += amount;
        emit Deposit(msg.sender, amount);
    }
    
    function submitBatch(bytes32 stateRoot) external onlyOperator {
        currentBatch++;
        stateRoots[currentBatch] = stateRoot;
        batchTimestamps[currentBatch] = block.timestamp;
        
        emit BatchSubmitted(currentBatch, stateRoot);
    }
    
    function requestWithdrawal(
        uint256 amount,
        uint256 batchId,
        bytes32[] calldata merkleProof
    ) external {
        require(batchId <= currentBatch, "Invalid batch");
        require(block.timestamp >= batchTimestamps[batchId] + CHALLENGE_PERIOD, "Challenge period not over");
        
        bytes32 withdrawalHash = keccak256(abi.encodePacked(msg.sender, amount, batchId));
        require(!processedWithdrawals[withdrawalHash], "Already processed");
        
        // Verify merkle proof (simplified)
        bytes32 leaf = keccak256(abi.encodePacked(msg.sender, amount));
        require(verifyMerkleProof(merkleProof, stateRoots[batchId], leaf), "Invalid proof");
        
        processedWithdrawals[withdrawalHash] = true;
        require(token.transfer(msg.sender, amount), "Transfer failed");
        
        emit WithdrawalProcessed(msg.sender, amount);
    }
    
    function verifyMerkleProof(
        bytes32[] memory proof,
        bytes32 root,
        bytes32 leaf
    ) internal pure returns (bool) {
        bytes32 computedHash = leaf;
        
        for (uint256 i = 0; i < proof.length; i++) {
            bytes32 proofElement = proof[i];
            if (computedHash <= proofElement) {
                computedHash = keccak256(abi.encodePacked(computedHash, proofElement));
            } else {
                computedHash = keccak256(abi.encodePacked(proofElement, computedHash));
            }
        }
        
        return computedHash == root;
    }
}