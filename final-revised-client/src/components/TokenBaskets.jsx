import React, { useState, useEffect } from 'react';
import { useWallet } from '@aptos-labs/wallet-adapter-react';
import { PlusIcon, TrashIcon, PencilIcon, EyeIcon } from '@heroicons/react/24/outline';
import { NETWORK, client, provider, cupcake_addr, meow_addr, MODULE_NAME, NODE_URL } from '../setup/setup';

const predefinedBaskets = [
  {
    id: 1,
    name: 'DeFi Blue Chips',
    description: 'Top DeFi tokens with proven track records',
    tokens: [
      { symbol: 'APT', name: 'Aptos', weight: 40, price: 12.50, change: 2.5 },
      { symbol: 'USDC', name: 'USD Coin', weight: 30, price: 1.00, change: 0.1 },
      { symbol: 'USDT', name: 'Tether', weight: 20, price: 1.00, change: 0.0 },
      { symbol: 'WETH', name: 'Wrapped Ethereum', weight: 10, price: 2500.00, change: 1.8 }
    ],
    totalValue: 0,
    apy: 12.5,
    risk: 'Medium',
    rebalanceFrequency: 'Monthly'
  },
  {
    id: 2,
    name: 'High Yield Farming',
    description: 'Aggressive yield farming strategies',
    tokens: [
      { symbol: 'APT', name: 'Aptos', weight: 50, price: 12.50, change: 2.5 },
      { symbol: 'USDC', name: 'USD Coin', weight: 30, price: 1.00, change: 0.1 },
      { symbol: 'USDT', name: 'Tether', weight: 20, price: 1.00, change: 0.0 }
    ],
    totalValue: 0,
    apy: 18.7,
    risk: 'High',
    rebalanceFrequency: 'Weekly'
  },
  {
    id: 3,
    name: 'Stablecoin Pool',
    description: 'Low-risk stablecoin strategies',
    tokens: [
      { symbol: 'USDC', name: 'USD Coin', weight: 50, price: 1.00, change: 0.1 },
      { symbol: 'USDT', name: 'Tether', weight: 30, price: 1.00, change: 0.0 },
      { symbol: 'DAI', name: 'Dai Stablecoin', weight: 20, price: 1.00, change: 0.2 }
    ],
    totalValue: 0,
    apy: 8.2,
    risk: 'Low',
    rebalanceFrequency: 'Monthly'
  }
];

export default function TokenBaskets() {
  const { connected, account, signAndSubmitTransaction } = useWallet();
  const [baskets, setBaskets] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedBasket, setSelectedBasket] = useState(null);
  const [investmentAmount, setInvestmentAmount] = useState('');
  const [isInvesting, setIsInvesting] = useState(false);

  useEffect(() => {
    // Load user's baskets from blockchain
    loadUserBaskets();
    // Test smart contract connection
    testSmartContractConnection();
    // Test wallet connection
    testWalletConnection();
  }, [account?.address]);

  // Robust submit helper: try adapter first, then Petra native API; normalize hash shape
  const submitTransaction = async (payload) => {
    try {
      const res = await signAndSubmitTransaction(payload);
      const hash = res?.hash || res?.transactionHash || res?.txnHash?.hash;
      if (hash) return { hash };
      return res;
    } catch (e) {
      console.warn('Adapter submit failed, trying Petra fallback…', e?.message || e);
    }
    if (typeof window !== 'undefined' && window.aptos?.signAndSubmitTransaction) {
      const res2 = await window.aptos.signAndSubmitTransaction({ payload });
      const hash2 = res2?.hash || res2?.transactionHash || res2?.txnHash?.hash;
      if (hash2) return { hash: hash2 };
      return res2;
    }
    throw new Error('No available wallet submit method');
  };

  const testWalletConnection = () => {
    console.log('=== WALLET CONNECTION TEST ===');
    console.log('Connected:', connected);
    console.log('Account:', account);
    console.log('Account address:', account?.address);
    console.log('Sign and submit function available:', typeof signAndSubmitTransaction);
    console.log('================================');
    
    // Test if we can create a simple transaction payload
    if (connected && account?.address) {
      const testSeeds = new TextEncoder().encode('test_seed');
      const testPayload = {
        type: 'entry_function_payload',
        function: `${cupcake_addr}::${MODULE_NAME}::deposit_in_resource_account`,
        type_arguments: [],
        arguments: [Array.from(testSeeds), '1000000'], // 0.01 APT in octa
      };
      console.log('Test payload created successfully:', testPayload);
      console.log('Contract address:', cupcake_addr);
      console.log('Module name:', MODULE_NAME);
      console.log('Ready for transactions!');
    } else {
      console.warn('Wallet not connected - cannot test transaction payload');
    }
  };

  const testSimpleTransaction = async () => {
    if (!connected || !account?.address) {
      alert('Please connect your wallet first');
      return;
    }

    try {
      console.log('=== SIMPLE TRANSACTION TEST ===');
      console.log('Wallet connected:', connected);
      console.log('Account address:', account.address);
      console.log('Sign and submit function type:', typeof signAndSubmitTransaction);
      console.log('Contract address:', cupcake_addr);
      console.log('Module name:', MODULE_NAME);
      
      // Test if signAndSubmitTransaction is actually a function
      if (typeof signAndSubmitTransaction !== 'function') {
        throw new Error('signAndSubmitTransaction is not a function');
      }
      
      const testSeeds = new TextEncoder().encode('simple_test');
      const seedsHex = `0x${Array.from(testSeeds).map((b) => b.toString(16).padStart(2, '0')).join('')}`;
      const payload = {
        type: 'entry_function_payload',
        function: `${cupcake_addr}::${MODULE_NAME}::deposit_in_resource_account`,
        type_arguments: [],
        arguments: [seedsHex, '1000000'], // 0.01 APT in octa
      };

      console.log('Simple test payload:', payload);
      console.log('Payload function:', payload.function);
      console.log('Payload arguments:', payload.arguments);
      console.log('Submitting simple transaction...');
      
      // Try to submit transaction with additional error handling
      let result;
      try {
        result = await submitTransaction(payload);
        console.log('Simple transaction result:', result);
        console.log('Result type:', typeof result);
        console.log('Result keys:', result ? Object.keys(result) : 'null/undefined');
      } catch (submitError) {
        console.error('Transaction submission error:', submitError);
        console.error('Submit error message:', submitError.message);
        console.error('Submit error stack:', submitError.stack);
        throw submitError; // Re-throw to be caught by outer catch
      }
      
      const txHash = result?.hash || result?.transactionHash || result?.txnHash?.hash;
      if (txHash) {
        console.log('Simple transaction successful! Hash:', txHash);
        alert(`Simple test successful! Hash: ${txHash}`);
      } else {
        console.error('Simple transaction failed - no hash:', result);
        alert('Simple test failed - no transaction hash');
      }
    } catch (error) {
      console.error('=== SIMPLE TRANSACTION ERROR DEBUG ===');
      console.error('Full error object:', error);
      console.error('Error message:', error.message);
      console.error('Error code:', error.code);
      console.error('Error details:', error.details);
      console.error('Error stack:', error.stack);
      console.error('Error string:', error.toString());
      console.error('Error type:', typeof error);
      console.error('Error keys:', Object.keys(error));
      console.error('=====================================');
      
      // Try to extract more specific error information
      let errorMessage = 'Unknown error occurred';
      if (error.message) {
        errorMessage = error.message;
      } else if (error.details) {
        errorMessage = error.details;
      } else if (error.toString && error.toString() !== '[object Object]') {
        errorMessage = error.toString();
      } else if (error.code) {
        errorMessage = `Error code: ${error.code}`;
      } else if (error.reason) {
        errorMessage = `Reason: ${error.reason}`;
      }
      
      alert(`Simple test failed: ${errorMessage}`);
    }
  };

  const testStandardTransfer = async () => {
    if (!connected || !account?.address) {
      alert('Please connect your wallet first');
      return;
    }

    try {
      console.log('=== STANDARD TRANSFER TEST ===');
      
      // Test with a standard Aptos transfer (this should work if wallet is working)
      const payload = {
        type: 'entry_function_payload',
        function: '0x1::coin::transfer',
        type_arguments: ['0x1::aptos_coin::AptosCoin'],
        arguments: [account.address, '1000'], // 0.00001 APT
      };
      
      console.log('Standard transfer payload:', payload);
      console.log('Submitting standard transfer...');
      
      const result = await submitTransaction(payload);
      console.log('Standard transfer result:', result);
      const txHash = result?.hash || result?.transactionHash || result?.txnHash?.hash;
      if (txHash) {
        console.log('Standard transfer successful! Hash:', txHash);
        alert(`Standard transfer successful! Hash: ${txHash}`);
      } else {
        console.error('Standard transfer failed - no hash:', result);
        alert('Standard transfer failed - no transaction hash');
      }
      
    } catch (error) {
      console.error('Standard transfer failed:', error);
      alert(`Standard transfer failed: ${error.message || 'Unknown error'}`);
    }
  };

  const testAlternativePayload = async () => {
    if (!connected || !account?.address) {
      alert('Please connect your wallet first');
      return;
    }

    try {
      console.log('=== ALTERNATIVE PAYLOAD TEST ===');
      
      // Try different payload formats
      const testSeeds = new TextEncoder().encode('alt_test');
      const seedsHex = `0x${Array.from(testSeeds).map((b) => b.toString(16).padStart(2, '0')).join('')}`;
      
      // Format 1: Standard format
      const payload1 = {
        type: 'entry_function_payload',
        function: `${cupcake_addr}::${MODULE_NAME}::deposit_in_resource_account`,
        type_arguments: [],
        arguments: [seedsHex, '1000000'],
      };
      
      // Format 2: Without type field
      const payload2 = {
        function: `${cupcake_addr}::${MODULE_NAME}::deposit_in_resource_account`,
        type_arguments: [],
        arguments: [seedsHex, '1000000'],
      };
      
      // Format 3: With different argument format
      const payload3 = {
        type: 'entry_function_payload',
        function: `${cupcake_addr}::${MODULE_NAME}::deposit_in_resource_account`,
        type_arguments: [],
        arguments: [seedsHex, '1000000'],
      };
      
      console.log('Trying payload format 1:', payload1);
      try {
        const result1 = await signAndSubmitTransaction(payload1);
        console.log('Payload 1 success:', result1);
        alert(`Alternative payload 1 successful! Hash: ${result1.hash}`);
        return;
      } catch (e1) {
        console.log('Payload 1 failed:', e1.message);
      }
      
      console.log('Trying payload format 2:', payload2);
      try {
        const result2 = await signAndSubmitTransaction(payload2);
        console.log('Payload 2 success:', result2);
        alert(`Alternative payload 2 successful! Hash: ${result2.hash}`);
        return;
      } catch (e2) {
        console.log('Payload 2 failed:', e2.message);
      }
      
      console.log('Trying payload format 3:', payload3);
      try {
        const result3 = await signAndSubmitTransaction(payload3);
        console.log('Payload 3 success:', result3);
        alert(`Alternative payload 3 successful! Hash: ${result3.hash}`);
        return;
      } catch (e3) {
        console.log('Payload 3 failed:', e3.message);
      }
      
      alert('All alternative payload formats failed');
      
    } catch (error) {
      console.error('Alternative payload test failed:', error);
      alert(`Alternative payload test failed: ${error.message || 'Unknown error'}`);
    }
  };

  const testBasicWallet = async () => {
    console.log('=== BASIC WALLET TEST ===');
    console.log('Connected:', connected);
    console.log('Account:', account);
    console.log('Account address:', account?.address);
    console.log('Sign and submit function:', signAndSubmitTransaction);
    console.log('Sign and submit function type:', typeof signAndSubmitTransaction);
    console.log('Sign and submit function name:', signAndSubmitTransaction?.name);
    console.log('Sign and submit function toString:', signAndSubmitTransaction?.toString());
    
    if (!connected) {
      alert('Wallet not connected');
      return;
    }
    
    if (!account?.address) {
      alert('No account address available');
      return;
    }
    
    if (typeof signAndSubmitTransaction !== 'function') {
      alert('signAndSubmitTransaction is not a function');
      return;
    }
    
    alert('Basic wallet test passed - wallet is properly connected and configured');
  };

  const testWalletBalance = async () => {
    if (!connected || !account?.address) {
      alert('Please connect your wallet first');
      return;
    }

    try {
      console.log('=== WALLET BALANCE TEST ===');
      console.log('Account address:', account.address);
      
      // Try to get account info using the client
      const accountInfo = await client.getAccount(account.address);
      console.log('Account info:', accountInfo);
      
      // Try to get account resources
      const resources = await client.getAccountResources(account.address);
      console.log('Account resources:', resources);
      
      // Look for APT balance
      const aptResource = resources.find(r => r.type.includes('AptosCoin'));
      if (aptResource) {
        console.log('APT resource found:', aptResource);
        const balance = aptResource.data.coin.value;
        console.log('APT balance:', balance);
        alert(`APT Balance: ${(parseInt(balance) / 1e8).toFixed(4)} APT`);
      } else {
        console.log('No APT resource found');
        alert('No APT balance found');
      }
    } catch (error) {
      console.error('Balance check failed:', error);
      alert(`Balance check failed: ${error.message || 'Unknown error'}`);
    }
  };

  const testSmartContractConnection = async () => {
    console.log('=== SMART CONTRACT CONFIGURATION ===');
    console.log('Contract address:', cupcake_addr);
    console.log('Module name:', MODULE_NAME);
    console.log('Network:', NETWORK);
    console.log('Node URL:', NODE_URL);
    console.log('Provider configured:', !!provider);
    console.log('Client configured:', !!client);
    console.log('=====================================');
    
    // Try to discover what's actually available
    await discoverAvailableContracts();
  };

  const discoverAvailableContracts = async () => {
    console.log('=== CONTRACT DISCOVERY ===');
    
    // Test common Aptos addresses
    const testAddresses = [
      '0x1', // Aptos framework
      '0x2', // Aptos framework
      '0x3', // Aptos framework
      '0x4', // Aptos framework
      '0x5', // Aptos framework
      '0x6', // Aptos framework
      '0x7', // Aptos framework
      '0x8', // Aptos framework
      '0x9', // Aptos framework
      '0xa', // Aptos framework
    ];

    for (const addr of testAddresses) {
      try {
        console.log(`Testing address: ${addr}`);
        const accountInfo = await provider.getAccount(addr);
        console.log(`✅ Address ${addr} exists:`, accountInfo);
        
        // Try to get modules
        try {
          const modules = await provider.getAccountModules(addr);
          console.log(`📦 Modules at ${addr}:`, modules.map(m => m.abi?.name || 'unnamed'));
          
          // Look for any finance-related modules
          const financeModules = modules.filter(m => 
            m.abi?.name?.toLowerCase().includes('coin') ||
            m.abi?.name?.toLowerCase().includes('finance') ||
            m.abi?.name?.toLowerCase().includes('cupcake') ||
            m.abi?.name?.toLowerCase().includes('basket')
          );
          
          if (financeModules.length > 0) {
            console.log(`🎯 Found finance modules at ${addr}:`, financeModules.map(m => m.abi?.name));
          }
        } catch (moduleError) {
          console.log(`❌ Could not get modules for ${addr}:`, moduleError.message);
        }
        
      } catch (error) {
        console.log(`❌ Address ${addr} not found:`, error.message);
      }
    }
    
    console.log('=== END CONTRACT DISCOVERY ===');
  };

  const loadUserBaskets = async () => {
    try {
      if (!account?.address) return;
      
      // Try to read user's baskets from blockchain
      const resource = await provider.getAccountResource(
        account.address,
        `${meow_addr}::${MODULE_NAME}::UserBaskets`
      );
      
      if (resource?.data?.baskets) {
        setBaskets(resource.data.baskets);
      } else {
        // If no baskets found, show predefined ones
        setBaskets(predefinedBaskets);
      }
    } catch (error) {
      console.log('No baskets found, showing predefined ones');
      setBaskets(predefinedBaskets);
    }
  };

  const investInBasket = async (basketId, amount) => {
    if (!connected || !account?.address) {
      alert('Please connect your wallet first');
      return;
    }

    setIsInvesting(true);
    try {
      const amountInOcta = Math.floor(parseFloat(amount) * 1e8);
      
      // Use the actual deployed function: deposit_in_resource_account
      // Parameters: &signer, vector<u8> (seeds), u64 (amount)
      const seeds = new TextEncoder().encode(`basket_${basketId}_${Date.now()}`);
      
      const payload = {
        type: 'entry_function_payload',
        function: `${cupcake_addr}::${MODULE_NAME}::deposit_in_resource_account`,
        type_arguments: [],
        arguments: [Array.from(seeds), amountInOcta.toString()],
      };

      console.log('Investment payload:', payload);
      console.log('Account address:', account.address);
      console.log('Connected:', connected);
      console.log('Using actual deployed function: deposit_in_resource_account');
      console.log('Seeds array:', Array.from(seeds));
      console.log('Amount in octa:', amountInOcta);

      // Use the standard payload format that works with Aptos wallet adapter
      console.log('Submitting transaction...');
      const result = await submitTransaction(payload);
      console.log('Transaction result:', result);

      const txHash = result?.hash || result?.transactionHash || result?.txnHash?.hash;
      if (txHash) {
        console.log('Transaction submitted successfully:', txHash);
        alert(`Deposit transaction submitted! Hash: ${txHash}`);
        loadUserBaskets(); // Reload baskets
        
        // Skip waiting for confirmation to avoid bytecode errors
        console.log('Transaction submitted - skipping confirmation wait to avoid provider issues');
        // You can check the transaction status later using the hash
      } else {
        console.error('Transaction failed - no hash returned:', result);
        alert('Transaction failed - no transaction hash returned');
      }
    } catch (error) {
      console.error('Investment failed - Full error object:', error);
      console.error('Error message:', error.message);
      console.error('Error code:', error.code);
      console.error('Error details:', error.details);
      console.error('Error string:', error.toString());
      
      // Extract meaningful error message
      let errorMessage = 'Unknown error occurred';
      if (error.message) {
        errorMessage = error.message;
      } else if (error.details) {
        errorMessage = error.details;
      } else if (error.toString && error.toString() !== '[object Object]') {
        errorMessage = error.toString();
      } else if (error.code) {
        errorMessage = `Error code: ${error.code}`;
      }
      
      alert(`Investment failed: ${errorMessage}`);
    } finally {
      setIsInvesting(false);
    }
  };

  const createCustomBasket = async (basketData) => {
    if (!connected || !account?.address) {
      alert('Please connect your wallet first');
      return;
    }

    try {
      // Basic client-side validation
      const amountStr = (basketData.amount ?? '').toString().trim();
      const amountNum = parseFloat(amountStr);
      if (!basketData.name || !basketData.description) {
        alert('Please provide basket name and description');
        return;
      }
      if (!amountStr || Number.isNaN(amountNum) || amountNum <= 0) {
        alert('Please provide a valid positive amount');
        return;
      }
      const validTokens = (basketData.tokens || []).filter(t => (t.symbol || '').trim() && (parseFloat(t.weight) || 0) > 0);
      if (validTokens.length === 0) {
        alert('Please add at least one token with symbol and weight');
        return;
      }
      const totalWeight = validTokens.reduce((s,t)=> s + (parseFloat(t.weight) || 0), 0);
      if (totalWeight > 100.0001) {
        alert('Total token weights cannot exceed 100%');
        return;
      }
      // Use the actual deployed function: deposit_in_resource_account
      // For custom baskets, we'll create a unique seed based on the basket data
      const basketSeed = new TextEncoder().encode(`custom_${basketData.name}_${Date.now()}`);
      const basketSeedHex = `0x${Array.from(basketSeed).map((b) => b.toString(16).padStart(2, '0')).join('')}`;
      const amountInOcta = Math.floor(amountNum * 1e8);
      
      const payload = {
        type: 'entry_function_payload',
        function: `${cupcake_addr}::${MODULE_NAME}::deposit_in_resource_account`,
        type_arguments: [],
        arguments: [basketSeedHex, amountInOcta.toString()],
      };

      console.log('Basket creation payload:', payload);
      console.log('Account address:', account.address);
      console.log('Using actual deployed function: deposit_in_resource_account');

      // Use the standard payload format that works with Aptos wallet adapter
      console.log('Submitting basket creation transaction...');
      const result = await submitTransaction(payload);
      console.log('Basket creation result:', result);

      const txHash2 = result?.hash || result?.transactionHash || result?.txnHash?.hash;
      if (txHash2) {
        console.log('Basket creation transaction submitted successfully:', txHash2);
        // Optimistically add a basket item to UI
        const newBasket = {
          id: Date.now(),
          name: basketData.name,
          description: basketData.description,
          tokens: validTokens.map(t => ({ symbol: t.symbol.trim(), weight: parseFloat(t.weight) || 0, price: 0, change: 0 })),
          totalValue: 0,
          apy: 0,
          risk: 'Medium',
          rebalanceFrequency: basketData.rebalanceFrequency || 'Monthly'
        };
        setBaskets(prev => [newBasket, ...prev]);
        alert(`Custom basket created! Tx: ${txHash2}`);
        setShowCreateModal(false);
      } else {
        console.error('Basket creation failed - no hash returned:', result);
        alert('Basket creation failed - no transaction hash returned');
      }
    } catch (error) {
      console.error('Basket creation failed - Full error object:', error);
      console.error('Error message:', error.message);
      console.error('Error code:', error.code);
      console.error('Error details:', error.details);
      
      // Extract meaningful error message
      let errorMessage = 'Unknown error occurred';
      if (error.message) {
        errorMessage = error.message;
      } else if (error.details) {
        errorMessage = error.details;
      } else if (error.toString && error.toString() !== '[object Object]') {
        errorMessage = error.toString();
      } else if (error.code) {
        errorMessage = `Error code: ${error.code}`;
      }
      
      alert(`Basket creation failed: ${errorMessage}`);
    }
  };

  const withdrawFromBasket = async (basketId) => {
    if (!connected || !account?.address) {
      alert('Please connect your wallet first');
      return;
    }

    try {
      // Use the actual deployed function: withdraw_from_resource_account
      const payload = {
        type: 'entry_function_payload',
        function: `${cupcake_addr}::${MODULE_NAME}::withdraw_from_resource_account`,
        type_arguments: [],
        arguments: [account.address], // source address
      };

      console.log('Withdraw payload:', payload);
      console.log('Using actual deployed function: withdraw_from_resource_account');

      // Use the standard payload format that works with Aptos wallet adapter
      console.log('Submitting withdrawal transaction...');
      const result = await submitTransaction(payload);
      console.log('Withdrawal result:', result);

      const txHash3 = result?.hash || result?.transactionHash || result?.txnHash?.hash;
      if (txHash3) {
        console.log('Withdrawal transaction submitted successfully:', txHash3);
        alert(`Withdrawal transaction submitted! Hash: ${txHash3}`);
        loadUserBaskets();
        
        // Skip waiting for confirmation to avoid bytecode errors
        console.log('Withdrawal submitted - skipping confirmation wait to avoid provider issues');
      } else {
        console.error('Withdrawal failed - no hash returned:', result);
        alert('Withdrawal failed - no transaction hash returned');
      }
    } catch (error) {
      console.error('Withdrawal failed:', error);
      alert(`Withdrawal failed: ${error.message || 'Unknown error occurred'}`);
    }
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'Low': return 'text-green-600 bg-green-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'High': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Token Baskets</h2>
          <p className="text-gray-600">Invest in pre-built or custom baskets of assets</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Create Custom Basket
          </button>
          <button
            onClick={testWalletConnection}
            className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50"
          >
            Test Wallet
          </button>
          <button
            onClick={() => investInBasket(1, '0.01')}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700"
          >
            Test Transaction
          </button>
          <button
            onClick={testSimpleTransaction}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
          >
            Simple Test
          </button>
          <button
            onClick={testWalletBalance}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700"
          >
            Check Balance
          </button>
          <button
            onClick={testBasicWallet}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-orange-600 hover:bg-orange-700"
          >
            Basic Test
          </button>
          <button
            onClick={testAlternativePayload}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-yellow-600 hover:bg-yellow-700"
          >
            Alt Payload
          </button>
          <button
            onClick={testStandardTransfer}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-pink-600 hover:bg-pink-700"
          >
            Standard Transfer
          </button>
        </div>
      </div>

      {/* Baskets Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {baskets.map((basket) => (
          <div key={basket.id} className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{basket.name}</h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(basket.risk)}`}>
                  {basket.risk} Risk
                </span>
              </div>
              
              <p className="text-sm text-gray-600 mb-4">{basket.description}</p>
              
              {/* APY and Rebalance */}
              <div className="flex items-center justify-between mb-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{basket.apy}%</div>
                  <div className="text-xs text-gray-500">APY</div>
                </div>
                <div className="text-center">
                  <div className="text-sm font-medium text-gray-900">{basket.rebalanceFrequency}</div>
                  <div className="text-xs text-gray-500">Rebalance</div>
                </div>
              </div>

              {/* Token Allocation */}
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-900 mb-2">Token Allocation</h4>
                <div className="space-y-2">
                  {basket.tokens.map((token, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-6 h-6 bg-gray-200 rounded-full mr-2"></div>
                        <span className="text-sm font-medium">{token.symbol}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">{token.weight}%</div>
                        <div className="text-xs text-gray-500">${token.price.toFixed(2)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Investment Form */}
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Investment Amount (APT)
                  </label>
                  <input
                    type="number"
                    value={investmentAmount}
                    onChange={(e) => setInvestmentAmount(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                  />
                </div>
                
                <div className="flex space-x-2">
                  <button
                    onClick={() => investInBasket(basket.id, investmentAmount)}
                    disabled={!investmentAmount || isInvesting}
                    className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isInvesting ? 'Depositing...' : 'Deposit'}
                  </button>
                  <button
                    onClick={() => withdrawFromBasket(basket.id)}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                  >
                    Withdraw
                  </button>
                  <button
                    onClick={() => setSelectedBasket(basket)}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                  >
                    <EyeIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create Custom Basket Modal */}
      {showCreateModal && (
        <CreateBasketModal
          onClose={() => setShowCreateModal(false)}
          onCreate={createCustomBasket}
        />
      )}

      {/* Basket Details Modal */}
      {selectedBasket && (
        <BasketDetailsModal
          basket={selectedBasket}
          onClose={() => setSelectedBasket(null)}
        />
      )}
    </div>
  );
}

// Create Custom Basket Modal Component
function CreateBasketModal({ onClose, onCreate }) {
  const [basketData, setBasketData] = useState({
    name: '',
    description: '',
    amount: '',
    tokens: [{ symbol: '', weight: 0 }],
    rebalanceFrequency: 'Monthly'
  });

  const addToken = () => {
    setBasketData(prev => ({
      ...prev,
      tokens: [...prev.tokens, { symbol: '', weight: 0 }]
    }));
  };

  const updateToken = (index, field, value) => {
    setBasketData(prev => ({
      ...prev,
      tokens: prev.tokens.map((token, i) => 
        i === index ? { ...token, [field]: value } : token
      )
    }));
  };

  const removeToken = (index) => {
    setBasketData(prev => ({
      ...prev,
      tokens: prev.tokens.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreate(basketData);
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Create Custom Basket</h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Basket Name</label>
              <input
                type="text"
                value={basketData.name}
                onChange={(e) => setBasketData(prev => ({ ...prev, name: e.target.value }))}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Initial Deposit Amount (APT)</label>
              <input
                type="number"
                value={basketData.amount}
                onChange={(e) => setBasketData(prev => ({ ...prev, amount: e.target.value }))}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="e.g., 0.1"
                min="0"
                step="0.01"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                value={basketData.description}
                onChange={(e) => setBasketData(prev => ({ ...prev, description: e.target.value }))}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                rows="3"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Tokens</label>
              {basketData.tokens.map((token, index) => (
                <div key={index} className="flex space-x-2 mt-2">
                  <input
                    type="text"
                    placeholder="Symbol (e.g., APT)"
                    value={token.symbol}
                    onChange={(e) => updateToken(index, 'symbol', e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                  <input
                    type="number"
                    placeholder="Weight %"
                    value={token.weight}
                    onChange={(e) => updateToken(index, 'weight', parseInt(e.target.value) || 0)}
                    className="w-20 px-3 py-2 border border-gray-300 rounded-md"
                    min="0"
                    max="100"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => removeToken(index)}
                    className="px-2 py-2 text-red-600 hover:text-red-800"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addToken}
                className="mt-2 text-sm text-indigo-600 hover:text-indigo-800"
              >
                + Add Token
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Rebalance Frequency</label>
              <select
                value={basketData.rebalanceFrequency}
                onChange={(e) => setBasketData(prev => ({ ...prev, rebalanceFrequency: e.target.value }))}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
                <option value="Quarterly">Quarterly</option>
              </select>
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                type="submit"
                className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
              >
                Create Basket
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// Basket Details Modal Component
function BasketDetailsModal({ basket, onClose }) {
  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">{basket.name}</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>
          
          <div className="space-y-4">
            <p className="text-sm text-gray-600">{basket.description}</p>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{basket.apy}%</div>
                <div className="text-xs text-gray-500">Expected APY</div>
              </div>
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-lg font-bold text-blue-600">{basket.rebalanceFrequency}</div>
                <div className="text-xs text-gray-500">Rebalance</div>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-2">Token Allocation</h4>
              <div className="space-y-2">
                {basket.tokens.map((token, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span className="font-medium">{token.symbol}</span>
                    <span className="text-sm text-gray-600">{token.weight}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
