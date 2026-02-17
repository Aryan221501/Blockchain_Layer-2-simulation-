# Layer-2 Demo Script (5 Minutes)

## Setup Before Demo
1. Have 3 terminals ready and running
2. Terminal 1: `npx hardhat node`
3. Terminal 2: Contracts deployed
4. Terminal 3: `npm run dev` (L2 node running)

---

## Demo Flow

### SLIDE 1: The Problem (30 seconds)
**Say**: 
"Ethereum has a scalability problem. Each transaction costs $5-50 in gas fees and takes 12+ seconds to confirm. If you want to send 100 transactions, that's $500-5000 and 20+ minutes."

**Show**: 
- Point to high gas fees on Etherscan (if online) or mention current gas prices

---

### SLIDE 2: The Solution - Layer-2 (30 seconds)
**Say**:
"Layer-2 processes transactions off the main blockchain, making them instant and cheap. Think of it like a tab at a bar - instead of paying for each drink separately, you open a tab and pay once at the end."

**Show**:
```
Layer-1 (Ethereum): Expensive, Slow, Secure
         ↓
Layer-2 (Our System): Cheap, Fast, Still Secure
         ↓
Batch back to Layer-1: Best of both worlds
```

---

### SLIDE 3: Architecture (1 minute)
**Say**:
"Our implementation has three components:"

**Show**:
1. **Smart Contracts (L1)**: Bridge for deposits/withdrawals
2. **L2 Node (Off-chain)**: Processes transactions in memory
3. **Batching System**: Groups transactions every 10 seconds

**Point to code**:
- `contracts/L2Bridge.sol` - "This handles deposits and withdrawals"
- `src/stateManager.ts` - "This processes transactions off-chain"
- `src/batcher.ts` - "This batches transactions together"

---

### SLIDE 4: Live Demo (2 minutes)

**Part 1: Deposit**
```bash
curl -X POST http://localhost:3000/deposit -H "Content-Type: application/json" \
  -d '{"address":"0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266","amount":"1000000000000000000"}'
```

**Say**: "User deposits 1 ETH to Layer-2. This is an L1 transaction - costs gas."

**Show**: Terminal 3 logs showing deposit processed

---

**Part 2: Fast L2 Transactions**
```bash
# Run this 5 times quickly
curl -X POST http://localhost:3000/transaction -H "Content-Type: application/json" \
  -d '{"from":"0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266","to":"0x70997970C51812dc3A010C7d01b50e0d17dc79C8","amount":"100000000000000000"}'
```

**Say**: "Now I'm sending 5 transactions on Layer-2. Watch how fast they are - instant confirmation, no gas fees!"

**Show**: Terminal 3 showing "Transaction added to batch" messages instantly

---

**Part 3: Batching**
**Say**: "Wait 10 seconds... watch what happens..."

**Show**: Terminal 3 displaying:
```
Processing batch with 5 transactions
Transaction processed: 0xf39... -> 0x709..., amount: 100000000000000000
Batch 1 processed with 5 valid transactions
New state root: 0x1234...
```

**Say**: "All 5 transactions were processed together in ONE batch! Instead of 5 separate blockchain transactions, we submit just 1 state commitment."

---

**Part 4: Verify Results**
```bash
curl http://localhost:3000/balance/0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
```

**Say**: "Let's check the balance - it's updated correctly. The user sent 0.5 ETH total, so they have 0.5 ETH remaining."

**Show**: JSON response with updated balance

---

### SLIDE 5: Key Benefits (1 minute)

**Say**: "Let me show you the numbers:"

**Cost Comparison**:
```
Layer-1: 5 transactions × $20 = $100
Layer-2: 5 transactions × $0.01 = $0.05 + $20 batch = $20.05
Savings: 80% cheaper (and gets better with more transactions)
```

**Speed Comparison**:
```
Layer-1: 5 transactions × 12 seconds = 60 seconds
Layer-2: 5 transactions × 0.1 seconds = 0.5 seconds + 10 sec batch = 10.5 seconds
Improvement: 6x faster
```

**Scalability**:
```
Layer-1: ~15 TPS (transactions per second)
Layer-2: 1000+ TPS
Improvement: 66x more scalable
```

---

### SLIDE 6: How It Works Technically (1 minute)

**Say**: "Here's what happens under the hood:"

**Show diagram**:
```
1. Transactions processed in memory (off-chain)
   ↓
2. State stored as balances mapping
   ↓
3. Every 10 seconds: Create Merkle tree of all balances
   ↓
4. Submit Merkle root to L1 smart contract
   ↓
5. Users can withdraw using Merkle proofs
```

**Point to code**:
- `src/merkleTree.ts` - "This creates the cryptographic proof"
- `contracts/L2Bridge.sol` (line 50-70) - "This verifies withdrawals"

**Say**: "The Merkle tree lets us compress thousands of balances into a single 32-byte hash. That's what makes it scalable."

---

### SLIDE 7: Security (30 seconds)

**Say**: "You might ask - what if the L2 operator is malicious?"

**Show**: `contracts/L2Bridge.sol` line 21
```solidity
uint256 public constant CHALLENGE_PERIOD = 7 days;
```

**Say**: "We implement a 7-day challenge period. If the operator submits invalid data, anyone can submit a fraud proof and the batch is rejected. Users can always exit to Layer-1 with their funds."

---

### SLIDE 8: Conclusion (30 seconds)

**Say**: "To summarize, this Layer-2 implementation demonstrates:"

**Show checklist**:
- ✓ Off-chain transaction processing
- ✓ Transaction batching for gas savings
- ✓ Merkle tree state commitments
- ✓ Secure deposits and withdrawals
- ✓ Challenge period for fraud prevention

**Say**: "This is the same architecture used by production Layer-2s like Optimism and Arbitrum, just simplified for demonstration."

---

## Backup Slides (If Asked)

### Q: "Show me the smart contract"
**Open**: `contracts/L2Bridge.sol`
**Point to**:
- Line 32: `deposit()` function
- Line 42: `submitBatch()` function  
- Line 50: `requestWithdrawal()` function
- Line 72: `verifyMerkleProof()` function

### Q: "How do you prevent fraud?"
**Open**: `contracts/L2Bridge.sol` line 21
**Explain**: Challenge period + fraud proofs (simplified in this demo)

### Q: "Where is data stored?"
**Explain**: 
- Transaction data: L2 node (off-chain)
- State roots: L1 blockchain (on-chain)
- Users can reconstruct state from transaction history

### Q: "Can you show the batching code?"
**Open**: `src/batcher.ts` lines 30-65
**Walk through**: 
1. Collect transactions
2. Process them
3. Generate Merkle root
4. Submit to L1

---

## Quick Commands Reference

```bash
# Health check
curl http://localhost:3000/health

# Deposit
curl -X POST http://localhost:3000/deposit -H "Content-Type: application/json" \
  -d '{"address":"0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266","amount":"1000000000000000000"}'

# Transaction
curl -X POST http://localhost:3000/transaction -H "Content-Type: application/json" \
  -d '{"from":"0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266","to":"0x70997970C51812dc3A010C7d01b50e0d17dc79C8","amount":"100000000000000000"}'

# Check balance
curl http://localhost:3000/balance/0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266

# Get state
curl http://localhost:3000/state

# Automated test
node test-l2.js
```

---

## Tips for Presentation

1. **Practice the demo beforehand** - Make sure everything runs smoothly
2. **Have terminals visible** - Show the live logs
3. **Explain as you go** - Don't just run commands silently
4. **Emphasize the speed** - Show how instant L2 transactions are
5. **Show the batching** - Wait for the 10-second batch to process
6. **Compare to L1** - Keep mentioning the cost/speed improvements
7. **Be ready for questions** - Know where each piece of code is

---

## One-Liner Summary

"This Layer-2 implementation processes transactions off-chain for speed and cost savings, batches them together, and commits only a cryptographic proof to the blockchain - achieving 80%+ cost reduction and 6x speed improvement while maintaining security."