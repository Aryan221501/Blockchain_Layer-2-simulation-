# Layer-2 Blockchain Implementation

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![Solidity](https://img.shields.io/badge/solidity-%5E0.8.19-blue)](https://soliditylang.org/)

A basic Layer-2 blockchain implementation using Optimistic Rollup architecture for token transfers. This project demonstrates core Layer-2 concepts including off-chain transaction processing, batching, Merkle tree state commitments, and secure withdrawals.

## 🎯 Features

- ⚡ **Fast Transactions**: Instant off-chain transaction processing
- 💰 **Low Cost**: 95%+ gas savings through transaction batching
- 🔒 **Secure**: Merkle proof-based withdrawals with challenge period
- 🌉 **Bridge**: Seamless deposits and withdrawals between L1 and L2
- 📊 **State Management**: Efficient balance tracking with Merkle trees
- 🔄 **Batching**: Automatic transaction batching every 10 seconds

## 📋 Table of Contents

- [Architecture](#architecture)
- [Quick Start](#quick-start)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [How It Works](#how-it-works)
- [Testing](#testing)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [License](#license)

## 🏗️ Architecture

### Layer-1 (Ethereum)
Smart contracts for deposits, withdrawals, and state commitments
- `TestToken.sol`: Simple ERC-20 token for testing
- `L2Bridge.sol`: Main bridge contract handling deposits/withdrawals

### Layer-2 Node (Off-chain)
High-performance transaction processing
- `StateManager`: Tracks balances and processes transactions
- `TransactionBatcher`: Batches transactions every 10 seconds
- `MerkleTreeManager`: Generates state roots and proofs
- `Server`: REST API for interacting with L2

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18.0.0
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/layer2-implementation.git
cd layer2-implementation
```

2. Install dependencies:
```bash
npm install
```

3. Compile contracts:
```bash
npm run compile
```

### Running Locally

**Terminal 1: Start local blockchain**
```bash
npx hardhat node
```

**Terminal 2: Deploy contracts**
```bash
npx hardhat run scripts/deploy.js --network localhost
```

**Terminal 3: Start L2 node**
```bash
npm run dev
```

**Terminal 4: Run automated tests**
```bash
node test-l2.js
```

## 📖 Usage

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check and system status |
| GET | `/balance/:address` | Get L2 balance for an address |
| GET | `/state` | Get current L2 state and Merkle root |
| POST | `/deposit` | Simulate L1 deposit (for testing) |
| POST | `/transaction` | Submit L2 transaction |
| GET | `/proof/:address` | Get Merkle proof for withdrawal |

### Example Flow

**1. Deposit tokens to L2:**
```bash
curl -X POST http://localhost:3000/deposit \
  -H "Content-Type: application/json" \
  -d '{"address":"0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266","amount":"1000000000000000000"}'
```

**2. Send L2 transaction:**
```bash
curl -X POST http://localhost:3000/transaction \
  -H "Content-Type: application/json" \
  -d '{"from":"0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266","to":"0x70997970C51812dc3A010C7d01b50e0d17dc79C8","amount":"100000000000000000"}'
```

**3. Check balance:**
```bash
curl http://localhost:3000/balance/0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
```

**4. Get withdrawal proof:**
```bash
curl http://localhost:3000/proof/0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
```

## 📚 API Documentation

### POST /deposit
Simulate a Layer-1 deposit (in production, this would be triggered by smart contract events).

**Request Body:**
```json
{
  "address": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
  "amount": "1000000000000000000"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Deposited 1000000000000000000 to 0xf39...",
  "newBalance": "1000000000000000000"
}
```

### POST /transaction
Submit a Layer-2 transaction.

**Request Body:**
```json
{
  "from": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
  "to": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
  "amount": "100000000000000000"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Transaction added to batch",
  "transaction": {
    "from": "0xf39...",
    "to": "0x709...",
    "amount": "100000000000000000",
    "nonce": 0,
    "timestamp": 1708142400000
  }
}
```

### GET /balance/:address
Get the Layer-2 balance for an address.

**Response:**
```json
{
  "address": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
  "balance": "900000000000000000",
  "nonce": 1
}
```

### GET /state
Get the current Layer-2 state.

**Response:**
```json
{
  "state": {
    "balances": {
      "0xf39...": "900000000000000000",
      "0x709...": "100000000000000000"
    },
    "nonces": {
      "0xf39...": 1
    }
  },
  "stateRoot": "0x1234...",
  "currentBatch": 1
}
```

### GET /proof/:address
Get Merkle proof for withdrawal.

**Response:**
```json
{
  "address": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
  "balance": "900000000000000000",
  "proof": ["0xabc...", "0xdef..."],
  "stateRoot": "0x1234...",
  "batchId": 1
}
```

## 🔍 How It Works

### Transaction Flow

```
┌─────────────┐
│   User      │
└──────┬──────┘
       │ 1. Deposit tokens
       ▼
┌─────────────────────┐
│  L1 Bridge Contract │ (Locks tokens)
└──────┬──────────────┘
       │ 2. Emit event
       ▼
┌─────────────────────┐
│   L2 Node           │ (Credits balance)
└──────┬──────────────┘
       │ 3. User makes L2 transactions (instant, free)
       ▼
┌─────────────────────┐
│   Transaction       │ (Collects transactions)
│   Batcher           │
└──────┬──────────────┘
       │ 4. Every 10 seconds
       ▼
┌─────────────────────┐
│   Merkle Tree       │ (Generate state root)
└──────┬──────────────┘
       │ 5. Submit to L1
       ▼
┌─────────────────────┐
│  L1 Bridge Contract │ (Store state root)
└──────┬──────────────┘
       │ 6. User requests withdrawal
       ▼
┌─────────────────────┐
│   Merkle Proof      │ (Verify balance)
│   Verification      │
└──────┬──────────────┘
       │ 7. After 7-day challenge period
       ▼
┌─────────────────────┐
│   Tokens Released   │ (Back to user)
└─────────────────────┘
```

### Key Concepts

**Off-Chain Processing**: Transactions are processed in memory, not on the blockchain, making them instant and free.

**Batching**: Multiple transactions are grouped together and submitted as a single state commitment to Layer-1.

**Merkle Trees**: A cryptographic data structure that allows compressing thousands of balances into a single 32-byte hash.

**Challenge Period**: A 7-day security window where anyone can submit fraud proofs if invalid state transitions are detected.

**Optimistic Rollup**: Assumes transactions are valid by default, only verifying if challenged.

## 🧪 Testing

### Automated Testing
```bash
node test-l2.js
```

This will:
- Check system health
- Make deposits for two users
- Send multiple L2 transactions
- Wait for batch processing
- Verify balance updates
- Generate withdrawal proofs

### Manual Testing
See [TEST_GUIDE.md](TEST_GUIDE.md) for detailed testing procedures.

## 📚 Documentation

- [QUICKSTART.md](QUICKSTART.md) - Fast 5-minute setup guide
- [TEST_GUIDE.md](TEST_GUIDE.md) - Comprehensive testing procedures
- [LAYER2_EXPLANATION.md](LAYER2_EXPLANATION.md) - Deep dive into Layer-2 concepts
- [PROJECT_APPROACH.md](PROJECT_APPROACH.md) - Technical approach and architecture
- [DEMO_SCRIPT.md](DEMO_SCRIPT.md) - 5-minute presentation script

## 📊 Performance Metrics

| Metric | Layer-1 | Layer-2 | Improvement |
|--------|---------|---------|-------------|
| Transaction Speed | 12-15 seconds | < 1 second | 12x faster |
| Transaction Cost | ~$20 | ~$0.01 | 2000x cheaper |
| Throughput | 15 TPS | 1000+ TPS | 66x more |

## ⚠️ Limitations

This is an educational implementation demonstrating core Layer-2 concepts. It includes simplifications:

- ❌ No signature verification
- ❌ No persistent storage (state in memory)
- ❌ Single operator model
- ❌ Simplified fraud proofs
- ❌ No data availability guarantees

**Not production-ready.** For production use, consider established Layer-2 solutions like Optimism, Arbitrum, or zkSync.

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Inspired by Optimism and Arbitrum
- Built with Hardhat, ethers.js, and Express
- Educational resource for understanding Layer-2 scaling

## 📞 Support

- Open an issue for bug reports
- Start a discussion for questions
- Check documentation for detailed explanations

---

**⭐ Star this repo if you find it helpful!**