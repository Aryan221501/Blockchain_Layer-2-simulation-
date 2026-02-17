export interface L2Transaction {
  from: string;
  to: string;
  amount: string;
  nonce: number;
  signature?: string;
  timestamp: number;
}

export interface L2State {
  balances: { [address: string]: string };
  nonces: { [address: string]: number };
}

export interface BatchData {
  transactions: L2Transaction[];
  stateRoot: string;
  batchId: number;
  timestamp: number;
}