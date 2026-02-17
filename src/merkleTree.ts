import { MerkleTree } from 'merkletreejs';
import { ethers } from 'ethers';
import { L2State } from './types';

export class MerkleTreeManager {
  
  static generateStateRoot(state: L2State): string {
    const leaves: string[] = [];
    
    // Create leaves from balance entries
    for (const [address, balance] of Object.entries(state.balances)) {
      if (balance !== '0') {
        const leaf = ethers.keccak256(
          ethers.solidityPacked(['address', 'uint256'], [address, balance])
        );
        leaves.push(leaf);
      }
    }
    
    if (leaves.length === 0) {
      return ethers.ZeroHash;
    }
    
    const tree = new MerkleTree(leaves, ethers.keccak256, { sortPairs: true });
    return tree.getHexRoot();
  }
  
  static generateMerkleProof(state: L2State, address: string): string[] {
    const leaves: string[] = [];
    const targetLeaf = ethers.keccak256(
      ethers.solidityPacked(['address', 'uint256'], [address, state.balances[address] || '0'])
    );
    
    // Create leaves from balance entries
    for (const [addr, balance] of Object.entries(state.balances)) {
      if (balance !== '0') {
        const leaf = ethers.keccak256(
          ethers.solidityPacked(['address', 'uint256'], [addr, balance])
        );
        leaves.push(leaf);
      }
    }
    
    if (leaves.length === 0) {
      return [];
    }
    
    const tree = new MerkleTree(leaves, ethers.keccak256, { sortPairs: true });
    return tree.getHexProof(targetLeaf);
  }
  
  static verifyProof(proof: string[], root: string, leaf: string): boolean {
    return MerkleTree.verify(proof, leaf, root, ethers.keccak256);
  }
}