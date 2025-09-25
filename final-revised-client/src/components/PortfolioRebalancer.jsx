import React, { useState, useEffect } from 'react';
import { useWallet } from '@aptos-labs/wallet-adapter-react';
import { ArrowPathIcon, ClockIcon, ChartBarIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { NETWORK, client, provider, cupcake_addr, meow_addr, MODULE_NAME } from '../setup/setup';

export default function PortfolioRebalancer() {
  const { connected, account, signAndSubmitTransaction } = useWallet();
  const [rebalanceSettings, setRebalanceSettings] = useState({
    enabled: true,
    frequency: 'Monthly',
    threshold: 5,
    autoExecute: true,
    lastRebalance: null,
    nextRebalance: null
  });
  const [portfolio, setPortfolio] = useState({
    totalValue: 120000,
    targetAllocation: {
      'APT': 40,
      'USDC': 30,
      'USDT': 20,
      'WETH': 10
    },
    currentAllocation: {
      'APT': 42.5,
      'USDC': 28.1,
      'USDT': 19.8,
      'WETH': 9.6
    },
    deviation: {
      'APT': 2.5,
      'USDC': -1.9,
      'USDT': -0.2,
      'WETH': -0.4
    }
  });
  const [isRebalancing, setIsRebalancing] = useState(false);
  const [rebalanceHistory, setRebalanceHistory] = useState([
    {
      id: 1,
      date: '2024-12-01',
      type: 'Automatic',
      changes: [
        { token: 'APT', action: 'Sell', amount: '2.5%', value: 3000 },
        { token: 'USDC', action: 'Buy', amount: '1.9%', value: 2280 },
        { token: 'USDT', action: 'Buy', amount: '0.2%', value: 240 },
        { token: 'WETH', action: 'Buy', amount: '0.4%', value: 480 }
      ],
      status: 'Completed',
      gasUsed: 0.0012
    },
    {
      id: 2,
      date: '2024-11-15',
      type: 'Manual',
      changes: [
        { token: 'APT', action: 'Buy', amount: '5.0%', value: 6000 },
        { token: 'WETH', action: 'Sell', amount: '5.0%', value: 6000 }
      ],
      status: 'Completed',
      gasUsed: 0.0008
    }
  ]);

  useEffect(() => {
    loadRebalanceSettings();
    calculateNextRebalance();
  }, []);

  const loadRebalanceSettings = async () => {
    try {
      if (!account?.address) return;
      
      const resource = await provider.getAccountResource(
        account.address,
        `${meow_addr}::${MODULE_NAME}::RebalanceSettings`
      );
      
      if (resource?.data) {
        setRebalanceSettings(resource.data);
      }
    } catch (error) {
      console.log('No rebalance settings found, using defaults');
    }
  };

  const calculateNextRebalance = () => {
    const now = new Date();
    const nextRebalance = new Date(now);
    
    switch (rebalanceSettings.frequency) {
      case 'Daily':
        nextRebalance.setDate(now.getDate() + 1);
        break;
      case 'Weekly':
        nextRebalance.setDate(now.getDate() + 7);
        break;
      case 'Monthly':
        nextRebalance.setMonth(now.getMonth() + 1);
        break;
      case 'Quarterly':
        nextRebalance.setMonth(now.getMonth() + 3);
        break;
    }
    
    setRebalanceSettings(prev => ({
      ...prev,
      nextRebalance: nextRebalance.toISOString().split('T')[0]
    }));
  };

  const executeRebalance = async () => {
    if (!connected || !account?.address) {
      alert('Please connect your wallet first');
      return;
    }

    setIsRebalancing(true);
    try {
      const payload = {
        type: 'entry_function_payload',
        function: `${cupcake_addr}::${MODULE_NAME}::execute_rebalance`,
        type_arguments: [],
        arguments: [],
      };

      const result = await signAndSubmitTransaction(payload);

      if (result?.hash) {
        await provider.waitForTransaction(result.hash);
        
        // Add to history
        const newRebalance = {
          id: rebalanceHistory.length + 1,
          date: new Date().toISOString().split('T')[0],
          type: 'Manual',
          changes: calculateRebalanceChanges(),
          status: 'Completed',
          gasUsed: 0.0015
        };
        
        setRebalanceHistory(prev => [newRebalance, ...prev]);
        alert('Portfolio rebalanced successfully!');
        
        // Update portfolio allocation
        setPortfolio(prev => ({
          ...prev,
          currentAllocation: prev.targetAllocation,
          deviation: Object.keys(prev.targetAllocation).reduce((acc, token) => {
            acc[token] = 0;
            return acc;
          }, {})
        }));
      }
    } catch (error) {
      console.error('Rebalance failed:', error);
      alert(`Rebalance failed: ${error.message || 'Unknown error occurred'}`);
    } finally {
      setIsRebalancing(false);
    }
  };

  const calculateRebalanceChanges = () => {
    const changes = [];
    Object.keys(portfolio.targetAllocation).forEach(token => {
      const deviation = portfolio.deviation[token];
      if (Math.abs(deviation) > 0.1) {
        changes.push({
          token,
          action: deviation > 0 ? 'Sell' : 'Buy',
          amount: `${Math.abs(deviation).toFixed(1)}%`,
          value: Math.abs(deviation) * portfolio.totalValue / 100
        });
      }
    });
    return changes;
  };

  const updateRebalanceSettings = async (newSettings) => {
    if (!connected || !account?.address) {
      alert('Please connect your wallet first');
      return;
    }

    try {
      const payload = {
        type: 'entry_function_payload',
        function: `${cupcake_addr}::${MODULE_NAME}::update_rebalance_settings`,
        type_arguments: [],
        arguments: [
          newSettings.enabled,
          newSettings.frequency,
          newSettings.threshold,
          newSettings.autoExecute
        ],
      };

      const result = await signAndSubmitTransaction(payload);

      if (result?.hash) {
        await provider.waitForTransaction(result.hash);
        setRebalanceSettings(newSettings);
        calculateNextRebalance();
        alert('Rebalance settings updated successfully!');
      }
    } catch (error) {
      console.error('Settings update failed:', error);
      alert(`Settings update failed: ${error.message || 'Unknown error occurred'}`);
    }
  };

  const needsRebalance = Object.values(portfolio.deviation).some(dev => Math.abs(dev) > rebalanceSettings.threshold);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Portfolio Rebalancer</h2>
          <p className="text-gray-600">Automatically maintain your target asset allocation</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className={`px-3 py-1 rounded-full text-sm font-medium ${
            rebalanceSettings.enabled 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {rebalanceSettings.enabled ? 'Enabled' : 'Disabled'}
          </div>
          <button
            onClick={executeRebalance}
            disabled={isRebalancing || !needsRebalance}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowPathIcon className="h-4 w-4 mr-2" />
            {isRebalancing ? 'Rebalancing...' : 'Rebalance Now'}
          </button>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ClockIcon className="h-8 w-8 text-indigo-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Next Rebalance</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {rebalanceSettings.nextRebalance || 'Not scheduled'}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ChartBarIcon className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Frequency</dt>
                  <dd className="text-lg font-medium text-gray-900">{rebalanceSettings.frequency}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ExclamationTriangleIcon className="h-8 w-8 text-yellow-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Threshold</dt>
                  <dd className="text-lg font-medium text-gray-900">{rebalanceSettings.threshold}%</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  needsRebalance ? 'bg-red-100' : 'bg-green-100'
                }`}>
                  <div className={`w-3 h-3 rounded-full ${
                    needsRebalance ? 'bg-red-500' : 'bg-green-500'
                  }`}></div>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Status</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {needsRebalance ? 'Needs Rebalance' : 'Balanced'}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Portfolio Allocation */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Current vs Target Allocation</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {Object.keys(portfolio.targetAllocation).map(token => {
              const target = portfolio.targetAllocation[token];
              const current = portfolio.currentAllocation[token];
              const deviation = portfolio.deviation[token];
              const needsAdjustment = Math.abs(deviation) > rebalanceSettings.threshold;
              
              return (
                <div key={token} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium">{token}</span>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">{token}</div>
                      <div className="text-sm text-gray-500">
                        Target: {target}% | Current: {current}%
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <div className={`text-sm font-medium ${
                        needsAdjustment ? 'text-red-600' : 'text-green-600'
                      }`}>
                        {deviation > 0 ? '+' : ''}{deviation.toFixed(1)}%
                      </div>
                      <div className="text-xs text-gray-500">Deviation</div>
                    </div>
                    
                    {needsAdjustment && (
                      <div className="text-sm text-red-600">
                        {deviation > 0 ? 'Sell' : 'Buy'} {Math.abs(deviation).toFixed(1)}%
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Settings */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Rebalance Settings</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rebalance Frequency
              </label>
              <select
                value={rebalanceSettings.frequency}
                onChange={(e) => setRebalanceSettings(prev => ({ ...prev, frequency: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
                <option value="Quarterly">Quarterly</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Deviation Threshold (%)
              </label>
              <input
                type="number"
                value={rebalanceSettings.threshold}
                onChange={(e) => setRebalanceSettings(prev => ({ ...prev, threshold: parseFloat(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                min="0.1"
                max="50"
                step="0.1"
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="enabled"
                checked={rebalanceSettings.enabled}
                onChange={(e) => setRebalanceSettings(prev => ({ ...prev, enabled: e.target.checked }))}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
              <label htmlFor="enabled" className="ml-2 block text-sm text-gray-900">
                Enable automatic rebalancing
              </label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="autoExecute"
                checked={rebalanceSettings.autoExecute}
                onChange={(e) => setRebalanceSettings(prev => ({ ...prev, autoExecute: e.target.checked }))}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
              <label htmlFor="autoExecute" className="ml-2 block text-sm text-gray-900">
                Auto-execute rebalancing
              </label>
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={() => updateRebalanceSettings(rebalanceSettings)}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
            >
              Save Settings
            </button>
          </div>
        </div>
      </div>

      {/* Rebalance History */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Rebalance History</h3>
        </div>
        <div className="overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Changes
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Gas Used
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {rebalanceHistory.map((rebalance) => (
                <tr key={rebalance.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {rebalance.date}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {rebalance.type}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    <div className="space-y-1">
                      {rebalance.changes.map((change, index) => (
                        <div key={index} className="text-xs">
                          {change.action} {change.amount} {change.token} (${change.value.toLocaleString()})
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      {rebalance.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {rebalance.gasUsed} APT
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
