// Simple test script for Layer-2 system
const http = require('http');

const API_URL = 'http://localhost:3000';
const USER1 = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';
const USER2 = '0x70997970C51812dc3A010C7d01b50e0d17dc79C8';

function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, API_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch (e) {
          resolve(body);
        }
      });
    });

    req.on('error', reject);
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runTests() {
  console.log('🚀 Starting Layer-2 Tests\n');

  try {
    // Test 1: Health Check
    console.log('Test 1: Health Check');
    const health = await makeRequest('GET', '/health');
    console.log('✓ Health:', health);
    console.log('');

    // Test 2: Deposit for User 1
    console.log('Test 2: Deposit 1 ETH for User 1');
    const deposit1 = await makeRequest('POST', '/deposit', {
      address: USER1,
      amount: '1000000000000000000'
    });
    console.log('✓ Deposit:', deposit1);
    console.log('');

    // Test 3: Deposit for User 2
    console.log('Test 3: Deposit 0.5 ETH for User 2');
    const deposit2 = await makeRequest('POST', '/deposit', {
      address: USER2,
      amount: '500000000000000000'
    });
    console.log('✓ Deposit:', deposit2);
    console.log('');

    // Test 4: Check Balances
    console.log('Test 4: Check Initial Balances');
    const balance1 = await makeRequest('GET', `/balance/${USER1}`);
    const balance2 = await makeRequest('GET', `/balance/${USER2}`);
    console.log('✓ User 1 Balance:', balance1);
    console.log('✓ User 2 Balance:', balance2);
    console.log('');

    // Test 5: Send Transaction
    console.log('Test 5: Send 0.1 ETH from User 1 to User 2');
    const tx1 = await makeRequest('POST', '/transaction', {
      from: USER1,
      to: USER2,
      amount: '100000000000000000'
    });
    console.log('✓ Transaction:', tx1);
    console.log('');

    // Test 6: Send Multiple Transactions
    console.log('Test 6: Send 3 more transactions (0.05 ETH each)');
    await makeRequest('POST', '/transaction', {
      from: USER1,
      to: USER2,
      amount: '50000000000000000'
    });
    await makeRequest('POST', '/transaction', {
      from: USER1,
      to: USER2,
      amount: '50000000000000000'
    });
    await makeRequest('POST', '/transaction', {
      from: USER1,
      to: USER2,
      amount: '50000000000000000'
    });
    console.log('✓ 3 transactions added to batch');
    console.log('');

    // Test 7: Wait for Batch Processing
    console.log('Test 7: Waiting 12 seconds for batch processing...');
    await sleep(12000);
    console.log('✓ Batch should be processed now');
    console.log('');

    // Test 8: Check Updated Balances
    console.log('Test 8: Check Updated Balances');
    const newBalance1 = await makeRequest('GET', `/balance/${USER1}`);
    const newBalance2 = await makeRequest('GET', `/balance/${USER2}`);
    console.log('✓ User 1 Balance:', newBalance1);
    console.log('✓ User 2 Balance:', newBalance2);
    console.log('');

    // Test 9: Get State
    console.log('Test 9: Get Current State');
    const state = await makeRequest('GET', '/state');
    console.log('✓ State Root:', state.stateRoot);
    console.log('✓ Current Batch:', state.currentBatch);
    console.log('');

    // Test 10: Get Withdrawal Proof
    console.log('Test 10: Get Withdrawal Proof for User 1');
    const proof = await makeRequest('GET', `/proof/${USER1}`);
    console.log('✓ Proof Length:', proof.proof.length);
    console.log('✓ Balance:', proof.balance);
    console.log('');

    console.log('🎉 All tests completed successfully!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Make sure the L2 node is running on http://localhost:3000');
  }
}

runTests();