import express from 'express';
import cors from 'cors';
import { StateManager } from './stateManager';
import { TransactionBatcher } from './batcher';
import { MerkleTreeManager } from './merkleTree';
import { L2Transaction } from './types';

const app = express();
const port = 3000;

// Initialize components
const stateManager = new StateManager();
const batcher = new TransactionBatcher(stateManager);

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    currentBatch: batcher.getCurrentBatchId(),
    pendingTransactions: batcher.getPendingTransactionCount()
  });
});

// Get balance
app.get('/balance/:address', (req, res) => {
  const { address } = req.params;
  const balance = stateManager.getBalance(address);
  const nonce = stateManager.getNonce(address);
  
  res.json({ address, balance, nonce });
});

// Get current state
app.get('/state', (req, res) => {
  const state = stateManager.getState();
  const stateRoot = MerkleTreeManager.generateStateRoot(state);
  
  res.json({ 
    state,
    stateRoot,
    currentBatch: batcher.getCurrentBatchId()
  });
});

// Deposit (simulate L1 deposit)
app.post('/deposit', (req, res) => {
  const { address, amount } = req.body;
  
  if (!address || !amount) {
    return res.status(400).json({ error: 'Address and amount required' });
  }
  
  try {
    stateManager.deposit(address, amount);
    res.json({ 
      success: true, 
      message: `Deposited ${amount} to ${address}`,
      newBalance: stateManager.getBalance(address)
    });
  } catch (error) {
    res.status(500).json({ error: 'Deposit failed' });
  }
});

// Submit L2 transaction
app.post('/transaction', (req, res) => {
  const { from, to, amount } = req.body;
  
  if (!from || !to || !amount) {
    return res.status(400).json({ error: 'From, to, and amount required' });
  }
  
  const transaction: L2Transaction = {
    from,
    to,
    amount,
    nonce: stateManager.getNonce(from),
    timestamp: Date.now()
  };
  
  const success = batcher.addTransaction(transaction);
  
  if (success) {
    res.json({ 
      success: true, 
      message: 'Transaction added to batch',
      transaction
    });
  } else {
    res.status(400).json({ error: 'Invalid transaction' });
  }
});

// Get merkle proof for withdrawal
app.get('/proof/:address', (req, res) => {
  const { address } = req.params;
  const state = stateManager.getState();
  const proof = MerkleTreeManager.generateMerkleProof(state, address);
  const stateRoot = MerkleTreeManager.generateStateRoot(state);
  
  res.json({
    address,
    balance: stateManager.getBalance(address),
    proof,
    stateRoot,
    batchId: batcher.getCurrentBatchId()
  });
});

app.listen(port, () => {
  console.log(`Layer-2 node running on http://localhost:${port}`);
  console.log('Available endpoints:');
  console.log('  GET  /health - Health check');
  console.log('  GET  /balance/:address - Get balance');
  console.log('  GET  /state - Get current state');
  console.log('  POST /deposit - Simulate deposit');
  console.log('  POST /transaction - Submit L2 transaction');
  console.log('  GET  /proof/:address - Get merkle proof');
});