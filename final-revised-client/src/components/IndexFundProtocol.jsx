import React, { useState, useEffect } from 'react';
import { useWallet } from '@aptos-labs/wallet-adapter-react';
import { PlusIcon, ChartBarIcon, UsersIcon, TrendingUpIcon, EyeIcon } from '@heroicons/react/24/outline';
import { NETWORK, client, provider, cupcake_addr, meow_addr, MODULE_NAME } from '../setup/setup';

const fundManagers = [
  {
    id: 1,
    name: 'DeFi Alpha Fund',
    manager: 'Crypto Capital LLC',
    description: 'Professional DeFi yield farming and liquidity provision strategies',
    totalValue: 2500000,
    investors: 1250,
    performance: {
      daily: 0.8,
      weekly: 5.2,
      monthly: 18.5,
      yearly: 245.3
    },
    risk: 'High',
    minInvestment: 100,
    managementFee: 2.0,
    performanceFee: 20.0,
    strategy: 'Active Trading',
    assets: ['APT', 'USDC', 'WETH', 'BTC'],
    apy: 24.5
  },
  {
    id: 2,
    name: 'Stable Growth Fund',
    manager: 'Aptos Ventures',
    description: 'Conservative growth strategy focusing on stablecoins and blue-chip tokens',
    totalValue: 1800000,
    investors: 890,
    performance: {
      daily: 0.3,
      weekly: 2.1,
      monthly: 8.7,
      yearly: 156.2
    },
    risk: 'Medium',
    minInvestment: 50,
    managementFee: 1.5,
    performanceFee: 15.0,
    strategy: 'Passive Index',
    assets: ['USDC', 'USDT', 'APT'],
    apy: 12.3
  },
  {
    id: 3,
    name: 'Yield Optimizer Fund',
    manager: 'YieldMax Capital',
    description: 'Automated yield optimization across multiple DeFi protocols',
    totalValue: 3200000,
    investors: 2100,
    performance: {
      daily: 0.5,
      weekly: 3.8,
      monthly: 15.2,
      yearly: 298.7
    },
    risk: 'Medium',
    minInvestment: 25,
    managementFee: 1.8,
    performanceFee: 18.0,
    strategy: 'Yield Farming',
    assets: ['APT', 'USDC', 'WETH', 'USDT', 'DAI'],
    apy: 19.8
  }
];

export default function IndexFundProtocol() {
  const { connected, account, signAndSubmitTransaction } = useWallet();
  const [funds, setFunds] = useState(fundManagers);
  const [userInvestments, setUserInvestments] = useState([]);
  const [selectedFund, setSelectedFund] = useState(null);
  const [investmentAmount, setInvestmentAmount] = useState('');
  const [isInvesting, setIsInvesting] = useState(false);
  const [showCreateFund, setShowCreateFund] = useState(false);

  useEffect(() => {
    loadUserInvestments();
  }, [account?.address]);

  const loadUserInvestments = async () => {
    try {
      if (!account?.address) return;
      
      const resource = await provider.getAccountResource(
        account.address,
        `${meow_addr}::${MODULE_NAME}::UserFundInvestments`
      );
      
      if (resource?.data?.investments) {
        setUserInvestments(resource.data.investments);
      }
    } catch (error) {
      console.log('No fund investments found');
    }
  };

  const investInFund = async (fundId, amount) => {
    if (!connected || !account?.address) {
      alert('Please connect your wallet first');
      return;
    }

    const fund = funds.find(f => f.id === fundId);
    if (parseFloat(amount) < fund.minInvestment) {
      alert(`Minimum investment is ${fund.minInvestment} APT`);
      return;
    }

    setIsInvesting(true);
    try {
      const amountInOcta = Math.floor(parseFloat(amount) * 1e8);
      
      const payload = {
        type: 'entry_function_payload',
        function: `${cupcake_addr}::${MODULE_NAME}::invest_in_fund`,
        type_arguments: [],
        arguments: [fundId, amountInOcta],
      };

      const result = await signAndSubmitTransaction(payload);

      if (result?.hash) {
        await provider.waitForTransaction(result.hash);
        
        // Add to user investments
        const newInvestment = {
          id: Date.now(),
          fundId,
          fundName: fund.name,
          amount: parseFloat(amount),
          shares: parseFloat(amount) / (fund.totalValue / fund.investors),
          timestamp: new Date().toISOString(),
          currentValue: parseFloat(amount)
        };
        
        setUserInvestments(prev => [...prev, newInvestment]);
        alert(`Successfully invested ${amount} APT in ${fund.name}!`);
      }
    } catch (error) {
      console.error('Investment failed:', error);
      alert(`Investment failed: ${error.message || 'Unknown error occurred'}`);
    } finally {
      setIsInvesting(false);
    }
  };

  const withdrawFromFund = async (investmentId) => {
    if (!connected || !account?.address) {
      alert('Please connect your wallet first');
      return;
    }

    try {
      const payload = {
        type: 'entry_function_payload',
        function: `${cupcake_addr}::${MODULE_NAME}::withdraw_from_fund`,
        type_arguments: [],
        arguments: [investmentId],
      };

      const result = await signAndSubmitTransaction(payload);

      if (result?.hash) {
        await provider.waitForTransaction(result.hash);
        setUserInvestments(prev => prev.filter(inv => inv.id !== investmentId));
        alert('Withdrawal successful!');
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

  const getPerformanceColor = (value) => {
    return value >= 0 ? 'text-green-600' : 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Index Fund Protocol</h2>
          <p className="text-gray-600">Invest in professionally managed funds and earn passive returns</p>
        </div>
        <button
          onClick={() => setShowCreateFund(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          Create Fund
        </button>
      </div>

      {/* User Investments Summary */}
      {userInvestments.length > 0 && (
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Your Fund Investments</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {userInvestments.map((investment) => (
                <div key={investment.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-medium text-gray-900">{investment.fundName}</h4>
                    <span className="text-sm text-gray-500">{investment.shares.toFixed(4)} shares</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Invested:</span>
                      <span className="font-medium">{investment.amount} APT</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Current Value:</span>
                      <span className="font-medium text-green-600">{investment.currentValue.toFixed(2)} APT</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Gain/Loss:</span>
                      <span className={`font-medium ${getPerformanceColor(investment.currentValue - investment.amount)}`}>
                        {((investment.currentValue - investment.amount) / investment.amount * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => withdrawFromFund(investment.id)}
                    className="mt-3 w-full text-sm text-red-600 hover:text-red-800"
                  >
                    Withdraw
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Available Funds */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {funds.map((fund) => (
          <div key={fund.id} className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{fund.name}</h3>
                  <p className="text-sm text-gray-600">by {fund.manager}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(fund.risk)}`}>
                  {fund.risk} Risk
                </span>
              </div>
              
              <p className="text-sm text-gray-600 mb-4">{fund.description}</p>
              
              {/* Performance Metrics */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{fund.apy}%</div>
                  <div className="text-xs text-gray-500">Expected APY</div>
                </div>
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-lg font-bold text-blue-600">${(fund.totalValue / 1000).toFixed(0)}K</div>
                  <div className="text-xs text-gray-500">Total Value</div>
                </div>
              </div>

              {/* Performance Table */}
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-900 mb-2">Performance</h4>
                <div className="grid grid-cols-4 gap-2 text-xs">
                  <div className="text-center">
                    <div className={`font-medium ${getPerformanceColor(fund.performance.daily)}`}>
                      {fund.performance.daily > 0 ? '+' : ''}{fund.performance.daily}%
                    </div>
                    <div className="text-gray-500">1D</div>
                  </div>
                  <div className="text-center">
                    <div className={`font-medium ${getPerformanceColor(fund.performance.weekly)}`}>
                      {fund.performance.weekly > 0 ? '+' : ''}{fund.performance.weekly}%
                    </div>
                    <div className="text-gray-500">1W</div>
                  </div>
                  <div className="text-center">
                    <div className={`font-medium ${getPerformanceColor(fund.performance.monthly)}`}>
                      {fund.performance.monthly > 0 ? '+' : ''}{fund.performance.monthly}%
                    </div>
                    <div className="text-gray-500">1M</div>
                  </div>
                  <div className="text-center">
                    <div className={`font-medium ${getPerformanceColor(fund.performance.yearly)}`}>
                      {fund.performance.yearly > 0 ? '+' : ''}{fund.performance.yearly}%
                    </div>
                    <div className="text-gray-500">1Y</div>
                  </div>
                </div>
              </div>

              {/* Fund Details */}
              <div className="mb-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Strategy:</span>
                  <span className="font-medium">{fund.strategy}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Min Investment:</span>
                  <span className="font-medium">{fund.minInvestment} APT</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Management Fee:</span>
                  <span className="font-medium">{fund.managementFee}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Performance Fee:</span>
                  <span className="font-medium">{fund.performanceFee}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Investors:</span>
                  <span className="font-medium">{fund.investors.toLocaleString()}</span>
                </div>
              </div>

              {/* Assets */}
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-900 mb-2">Assets</h4>
                <div className="flex flex-wrap gap-2">
                  {fund.assets.map((asset, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                    >
                      {asset}
                    </span>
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
                    placeholder={`Min: ${fund.minInvestment}`}
                    min={fund.minInvestment}
                    step="0.01"
                  />
                </div>
                
                <div className="flex space-x-2">
                  <button
                    onClick={() => investInFund(fund.id, investmentAmount)}
                    disabled={!investmentAmount || isInvesting || parseFloat(investmentAmount) < fund.minInvestment}
                    className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isInvesting ? 'Investing...' : 'Invest Now'}
                  </button>
                  <button
                    onClick={() => setSelectedFund(fund)}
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

      {/* Fund Details Modal */}
      {selectedFund && (
        <FundDetailsModal
          fund={selectedFund}
          onClose={() => setSelectedFund(null)}
          onInvest={investInFund}
        />
      )}

      {/* Create Fund Modal */}
      {showCreateFund && (
        <CreateFundModal
          onClose={() => setShowCreateFund(false)}
          onCreate={() => {}}
        />
      )}
    </div>
  );
}

// Fund Details Modal Component
function FundDetailsModal({ fund, onClose, onInvest }) {
  const [investmentAmount, setInvestmentAmount] = useState('');

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-gray-900">{fund.name}</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Fund Overview */}
            <div className="space-y-4">
              <div>
                <h4 className="text-lg font-medium text-gray-900 mb-2">Fund Overview</h4>
                <p className="text-sm text-gray-600">{fund.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-3xl font-bold text-green-600">{fund.apy}%</div>
                  <div className="text-sm text-gray-500">Expected APY</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">${(fund.totalValue / 1000000).toFixed(1)}M</div>
                  <div className="text-sm text-gray-500">Total Value</div>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Manager:</span>
                  <span className="font-medium">{fund.manager}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Strategy:</span>
                  <span className="font-medium">{fund.strategy}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Investors:</span>
                  <span className="font-medium">{fund.investors.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Performance Chart Placeholder */}
            <div className="space-y-4">
              <h4 className="text-lg font-medium text-gray-900">Performance History</h4>
              <div className="h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <ChartBarIcon className="h-12 w-12 mx-auto mb-2" />
                  <p>Performance chart would be displayed here</p>
                </div>
              </div>
            </div>
          </div>

          {/* Investment Form */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="text-lg font-medium text-gray-900 mb-4">Invest in this Fund</h4>
            <div className="flex space-x-4">
              <input
                type="number"
                value={investmentAmount}
                onChange={(e) => setInvestmentAmount(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder={`Minimum: ${fund.minInvestment} APT`}
                min={fund.minInvestment}
                step="0.01"
              />
              <button
                onClick={() => onInvest(fund.id, investmentAmount)}
                disabled={!investmentAmount || parseFloat(investmentAmount) < fund.minInvestment}
                className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Invest Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Create Fund Modal Component
function CreateFundModal({ onClose, onCreate }) {
  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Create New Fund</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>
          
          <div className="text-center py-8">
            <UsersIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Fund creation feature coming soon!</p>
            <p className="text-sm text-gray-500 mt-2">
              This will allow you to create and manage your own investment funds.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
