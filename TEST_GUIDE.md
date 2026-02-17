# Step-by-Step Testing Guide

## Step 1: Install Dependencies
```bash
npm install
```

## Step 2: Compile Smart Contracts
```bash
npx hardhat compile
```
Expected output: "Compiled X Solidity files successfully"

## Step 3: Start Local Blockchain (Terminal 1)
Open a new terminal and run:
```bash
npx hardhat node
```
Expected output: 
- Started HTTP and WebSocket JSON-RPC server
- List of 20 test accounts with private keys
- Keep this terminal running

## Step 4: Deploy Contracts (Terminal 2)
In a new terminal, run:
```bash
npx hardhat run scripts/deploy.js --network localhost
```
Expected output:
- TestToken deployed to: 0x...
- L2Bridge deployed to: 0x...
- Deployer address: 0x...
- Deployer token balance: 1000000.0

## Step 5: Start L2 Node (Terminal 3)
In a new terminal, run:
```bash
npm run dev
```
Expected output:
- Layer-2 node running on http://localhost:3000
- List of available endpoints

## Step 6: Test the System

### Test 1: Health Check
```bash
curl http://localhost:3000/health
```
Expected: `{"status":"healthy","currentBatch":0,"pendingTransactions":0}`

### Test 2: Deposit Tokens (Simulate L1 Deposit)
```bash
curl -X POST http://localhost:3000/deposit -H "Content-Type: application/json" -d "{\"address\":\"0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266\",\"amount\":\"1000000000000000000\"}"
```
Expected: `{"success":true,"message":"Deposited...","newBalance":"1000000000000000000"}`

### Test 3: Check Balance
```bash
curl http://localhost:3000/balance/0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
```
Expected: `{"address":"0xf39...","balance":"1000000000000000000","nonce":0}`

### Test 4: Make Another Deposit (Second User)
```bash
curl -X POST http://localhost:3000/deposit -H "Content-Type: application/json" -d "{\"address\":\"0x70997970C51812dc3A010C7d01b50e0d17dc79C8\",\"amount\":\"500000000000000000\"}"
```

### Test 5: Send L2 Transaction
```bash
curl -X POST http://localhost:3000/transaction -H "Content-Type: application/json" -d "{\"from\":\"0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266\",\"to\":\"0x70997970C51812dc3A010C7d01b50e0d17dc79C8\",\"amount\":\"100000000000000000\"}"
```
Expected: `{"success":true,"message":"Transaction added to batch",...}`

### Test 6: Wait 10 Seconds
The batcher processes transactions every 10 seconds. Wait and watch Terminal 3 for:
```
Processing batch with 1 transactions
Transaction processed: 0xf39... -> 0x709..., amount: 100000000000000000
Batch 1 processed with 1 valid transactions
New state root: 0x...
```

### Test 7: Check Updated Balances
```bash
curl http://localhost:3000/balance/0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
```
Expected: Balance reduced by 100000000000000000 (0.1 ETH)

```bash
curl http://localhost:3000/balance/0x70997970C51812dc3A010C7d01b50e0d17dc79C8
```
Expected: Balance increased by 100000000000000000 (0.1 ETH)

### Test 8: Check Current State
```bash
curl http://localhost:3000/state
```
Expected: Full state with all balances and current state root

### Test 9: Get Withdrawal Proof
```bash
curl http://localhost:3000/proof/0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
```
Expected: Merkle proof array for withdrawal verification

### Test 10: Send Multiple Transactions
```bash
curl -X POST http://localhost:3000/transaction -H "Content-Type: application/json" -d "{\"from\":\"0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266\",\"to\":\"0x70997970C51812dc3A010C7d01b50e0d17dc79C8\",\"amount\":\"50000000000000000\"}"

curl -X POST http://localhost:3000/transaction -H "Content-Type: application/json" -d "{\"from\":\"0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266\",\"to\":\"0x70997970C51812dc3A010C7d01b50e0d17dc79C8\",\"amount\":\"50000000000000000\"}"

curl -X POST http://localhost:3000/transaction -H "Content-Type: application/json" -d "{\"from\":\"0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266\",\"to\":\"0x70997970C51812dc3A010C7d01b50e0d17dc79C8\",\"amount\":\"50000000000000000\"}"
```
Wait 10 seconds and watch all 3 transactions get batched together!

## Troubleshooting

### Issue: "Cannot find module"
Solution: Run `npm install` again

### Issue: "Port 3000 already in use"
Solution: Kill the process using port 3000 or change port in src/server.ts

### Issue: "Network connection error"
Solution: Make sure hardhat node is running in Terminal 1

### Issue: "Insufficient balance"
Solution: Make sure you deposited tokens first using Test 2

## What You Should See

1. **Terminal 1 (Hardhat)**: Blockchain logs
2. **Terminal 2**: Deployment addresses
3. **Terminal 3**: L2 node logs showing:
   - Deposits being processed
   - Transactions added to batch
   - Batch processing every 10 seconds
   - State root updates

## Success Indicators

✓ Health endpoint returns healthy status
✓ Deposits increase balances
✓ Transactions are batched every 10 seconds
✓ Balances update correctly after transactions
✓ State root changes after each batch
✓ Merkle proofs are generated

## Notes

- Use addresses from hardhat node (shown in Terminal 1)
- First address: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
- Second address: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8
- Amounts are in Wei (1 ETH = 1000000000000000000 Wei)