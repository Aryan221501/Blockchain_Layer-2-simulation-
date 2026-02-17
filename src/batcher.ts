import { L2Transaction, BatchData } from './types';
import { StateManager } from './stateManager';
import { MerkleTreeManager } from './merkleTree';
import { ethers } from 'ethers';

export class TransactionBatcher {
  private pendingTransactions: L2Transaction[] = [];
  private stateManager: StateManager;
  private batchId: number = 0;
  private batchInterval: number = 10000; // 10 seconds
  
  constructor(stateManager: StateManager) {
    this.stateManager = stateManager;
    this.startBatching();
  }
  
  addTransaction(tx: L2Transaction): boolean {
    // Basic validation
    if (!ethers.isAddress(tx.from) || !ethers.isAddress(tx.to)) {
      console.log('Invalid address in transaction');
      return false;
    }
    
    if (ethers.getBigInt(tx.amount) <= 0) {
      console.log('Invalid amount in transaction');
      return false;
    }
    
    this.pendingTransactions.push(tx);
    console.log(`Transaction added to batch: ${tx.from} -> ${tx.to}, amount: ${tx.amount}`);
    return true;
  }
  
  private startBatching(): void {
    setInterval(() => {
      this.processBatch();
    }, this.batchInterval);
  }
  
  private processBatch(): BatchData | null {
    if (this.pendingTransactions.length === 0) {
      return null;
    }
    
    console.log(`Processing batch with ${this.pendingTransactions.length} transactions`);
    
    const validTransactions: L2Transaction[] = [];
    const currentState = this.stateManager.getState();
    
    // Process each transaction
    for (const tx of this.pendingTransactions) {
      if (this.stateManager.processTransaction(tx)) {
        validTransactions.push(tx);
      }
    }
    
    // Generate state root
    const newState = this.stateManager.getState();
    const stateRoot = MerkleTreeManager.generateStateRoot(newState);
    
    const batch: BatchData = {
      transactions: validTransactions,
      stateRoot,
      batchId: ++this.batchId,
      timestamp: Date.now()
    };
    
    // Clear pending transactions
    this.pendingTransactions = [];
    
    console.log(`Batch ${batch.batchId} processed with ${validTransactions.length} valid transactions`);
    console.log(`New state root: ${stateRoot}`);
    
    return batch;
  }
  
  getCurrentBatchId(): number {
    return this.batchId;
  }
  
  getPendingTransactionCount(): number {
    return this.pendingTransactions.length;
  }
}