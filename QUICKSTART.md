# Quick Start Guide

## Prerequisites
- Node.js installed
- 3 terminal windows

## Setup (5 minutes)

### Terminal 1: Blockchain
```bash
npm install
npx hardhat compile
npx hardhat node
```
Leave this running. You'll see 20 test accounts.

### Terminal 2: Deploy Contracts
Wait for Terminal 1 to be ready, then:
```bash
npx hardhat run scripts/deploy.js --network localhost
```
You should see contract addresses. Keep note of them.

### Terminal 3: Start L2 Node
```bash
npm run dev
```
You should see "Layer-2 node running on http://localhost:3000"

## Quick Test (1 minute)

### Option A: Automated Test Script
In a new terminal:
```bash
node test-l2.js
```
This will run all tests automatically and show results.

### Option B: Manual Test
```bash
# 1. Health check
curl http://localhost:3000/health

# 2. Deposit tokens
curl -X POST http://localhost:3000/deposit -H "Content-Type: application/json" -d "{\"address\":\"0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266\",\"amount\":\"1000000000000000000\"}"

# 3. Check balance
curl http://localhost:3000/balance/0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266

# 4. Send transaction
curl -X POST http://localhost:3000/transaction -H "Content-Type: application/json" -d "{\"from\":\"0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266\",\"to\":\"0x70997970C51812dc3A010C7d01b50e0d17dc79C8\",\"amount\":\"100000000000000000\"}"

# 5. Wait 10 seconds, then check balance again
curl http://localhost:3000/balance/0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
```

## What to Look For

### Terminal 1 (Hardhat Node)
- Should show "Started HTTP and WebSocket JSON-RPC server"
- Lists 20 accounts with addresses starting with 0x

### Terminal 2 (Deploy)
- "TestToken deployed to: 0x..."
- "L2Bridge deployed to: 0x..."
- "Deployer token balance: 1000000.0"

### Terminal 3 (L2 Node)
- "Layer-2 node running on http://localhost:3000"
- When you send transactions, you'll see:
  - "Transaction added to batch"
  - Every 10 seconds: "Processing batch with X transactions"
  - "Batch X processed with Y valid transactions"
  - "New state root: 0x..."

## Success Checklist

✓ All 3 terminals running without errors
✓ Health endpoint returns `{"status":"healthy"}`
✓ Deposits increase balances
✓ Transactions get batched every 10 seconds
✓ Balances update after batch processing

## Common Issues

**"Cannot find module"**
→ Run `npm install`

**"Port already in use"**
→ Kill process on that port or change port in code

**"Connection refused"**
→ Make sure hardhat node is running first

**"Insufficient balance"**
→ Deposit tokens first before sending transactions

## Stop Everything

Press `Ctrl+C` in each terminal to stop:
1. Terminal 3 (L2 Node)
2. Terminal 2 (already stopped after deploy)
3. Terminal 1 (Hardhat Node)