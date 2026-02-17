import { L2Transaction, L2State } from './types';
import { ethers } from 'ethers';

export class StateManager {
  private state: L2State;
  
  constructor() {
    this.state = {
      balances: {},
      nonces: {}
    };
  }
  
  getBalance(address: string): string {
    return this.state.balances[address] || '0';
  }
  
  getNonce(address: string): number {
    return this.state.nonces[address] || 0;
  }
  
  deposit(address: string, amount: string): void {
    const currentBalance = ethers.getBigInt(this.getBalance(address));
    const depositAmount = ethers.getBigInt(amount);
    const newBalance = currentBalance + depositAmount;
    
    this.state.balances[address] = newBalance.toString();
    console.log(`Deposit: ${address} balance updated to ${newBalance.toString()}`);
  }
  
  processTransaction(tx: L2Transaction): boolean {
    const fromBalance = ethers.getBigInt(this.getBalance(tx.from));
    const amount = ethers.getBigInt(tx.amount);
    const expectedNonce = this.getNonce(tx.from);
    
    // Validate transaction
    if (tx.nonce !== expectedNonce) {
      console.log(`Invalid nonce: expected ${expectedNonce}, got ${tx.nonce}`);
      return false;
    }
    
    if (fromBalance < amount) {
      console.log(`Insufficient balance: ${fromBalance.toString()} < ${amount.toString()}`);
      return false;
    }
    
    // Update balances
    const newFromBalance = fromBalance - amount;
    const toBalance = ethers.getBigInt(this.getBalance(tx.to));
    const newToBalance = toBalance + amount;
    
    this.state.balances[tx.from] = newFromBalance.toString();
    this.state.balances[tx.to] = newToBalance.toString();
    this.state.nonces[tx.from] = expectedNonce + 1;
    
    console.log(`Transaction processed: ${tx.from} -> ${tx.to}, amount: ${amount.toString()}`);
    return true;
  }
  
  getState(): L2State {
    return { ...this.state };
  }
  
  setState(newState: L2State): void {
    this.state = { ...newState };
  }
}