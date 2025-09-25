import React, { useState, useEffect } from 'react';
import { useWallet } from '@aptos-labs/wallet-adapter-react';
import { 
  ChartBarIcon, 
  ArrowTrendingUpIcon, 
  ArrowUpIcon, 
  ArrowDownIcon,
  CurrencyDollarIcon,
  ChartPieIcon
} from '@heroicons/react/24/outline';
import { provider, meow_addr, MODULE_NAME } from '../setup/setup';

export default function RealTimeAnalytics() {
  const { account } = useWallet();
  const [analytics, setAnalytics] = useState({
    portfolioValue: 120000,
    totalReturn: 15.2,
    dailyChange: 2.5,
    weeklyChange: 8.7,
    monthlyChange: 15.2,
    yearlyChange: 45.8,
    riskScore: 6.5,
    sharpeRatio: 1.8,
    maxDrawdown: -8.2,
    volatility: 12.3
  });
  const [marketData, setMarketData] = useState({
    totalValueLocked: 2400000,
    activeUsers: 1200,
    totalTrades: 15000,
    averageApy: 18.5
  });
  const [assetAllocation] = useState([
    { name: 'APT', value: 48000, percentage: 40, color: 'bg-blue-500' },
    { name: 'USDC', value: 36000, percentage: 30, color: 'bg-green-500' },
    { name: 'USDT', value: 24000, percentage: 20, color: 'bg-purple-500' },
    { name: 'WETH', value: 12000, percentage: 10, color: 'bg-orange-500' }
  ]);
  const [recentTrades] = useState([
    {
      id: 1,
      type: 'Buy',
      asset: 'APT',
      amount: 100,
      price: 12.75,
      timestamp: '2024-12-15 14:30:25',
      status: 'Completed'
    },
    {
      id: 2,
      type: 'Sell',
      asset: 'USDC',
      amount: 500,
      price: 1.00,
      timestamp: '2024-12-15 13:15:42',
      status: 'Completed'
    },
    {
      id: 3,
      type: 'Buy',
      asset: 'WETH',
      amount: 2.5,
      price: 2500.00,
      timestamp: '2024-12-15 11:45:18',
      status: 'Completed'
    }
  ]);
  const [isLive, setIsLive] = useState(true);


  useEffect(() => {
    const loadData = async () => {
      try {
        if (!account?.address) return;
        
        // Load portfolio analytics from blockchain
        const portfolioResource = await provider.getAccountResource(
          account.address,
          `${meow_addr}::${MODULE_NAME}::PortfolioAnalytics`
        );
        
        if (portfolioResource?.data) {
          setAnalytics(portfolioResource.data);
        }

        // Load market data
        const marketResource = await provider.getAccountResource(
          account.address,
          `${meow_addr}::${MODULE_NAME}::MarketData`
        );
        
        if (marketResource?.data) {
          setMarketData(marketResource.data);
        }
      } catch (error) {
        console.log('Using mock analytics data');
      }
    };

    loadData();
    
    // Simulate real-time updates
    const interval = setInterval(() => {
      if (isLive) {
        updateAnalyticsData();
      }
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, [account?.address, isLive]);

  const updateAnalyticsData = () => {
    // Simulate real-time price updates
    setAnalytics(prev => ({
      ...prev,
      portfolioValue: prev.portfolioValue + (Math.random() - 0.5) * 1000,
      dailyChange: prev.dailyChange + (Math.random() - 0.5) * 0.5,
      riskScore: Math.max(1, Math.min(10, prev.riskScore + (Math.random() - 0.5) * 0.2))
    }));

    // Update price data would be implemented here
    // setPriceData(prev => {
    //   const newData = [...prev];
    //   const lastPrice = newData[newData.length - 1].price;
    //   const newPrice = lastPrice + (Math.random() - 0.5) * 0.5;
    //   newData.push({
    //     time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    //     price: Math.max(0, newPrice)
    //   });
    //   return newData.slice(-7); // Keep only last 7 data points
    // });
  };

  const getChangeColor = (change) => {
    return change >= 0 ? 'text-green-600' : 'text-red-600';
  };

  const getChangeIcon = (change) => {
    return change >= 0 ? ArrowUpIcon : ArrowDownIcon;
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatPercentage = (value) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Real-time Analytics</h2>
          <p className="text-gray-600">Live portfolio tracking and market insights</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className={`flex items-center px-3 py-1 rounded-full text-sm font-medium ${
            isLive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
          }`}>
            <div className={`w-2 h-2 rounded-full mr-2 ${
              isLive ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
            }`}></div>
            {isLive ? 'Live' : 'Paused'}
          </div>
          <button
            onClick={() => setIsLive(!isLive)}
            className="px-3 py-1 text-sm text-indigo-600 hover:text-indigo-800"
          >
            {isLive ? 'Pause' : 'Resume'}
          </button>
        </div>
      </div>

      {/* Portfolio Overview Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CurrencyDollarIcon className="h-8 w-8 text-indigo-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Portfolio Value</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {formatCurrency(analytics.portfolioValue)}
                  </dd>
                </dl>
              </div>
            </div>
            <div className="mt-2">
              <div className={`flex items-center text-sm ${getChangeColor(analytics.dailyChange)}`}>
                {React.createElement(getChangeIcon(analytics.dailyChange), { className: "h-4 w-4 mr-1" })}
                <span className="font-medium">{formatPercentage(analytics.dailyChange)}</span>
                <span className="ml-1 text-gray-500">today</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ArrowTrendingUpIcon className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Return</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {formatPercentage(analytics.totalReturn)}
                  </dd>
                </dl>
              </div>
            </div>
            <div className="mt-2">
              <div className="text-sm text-gray-500">All time</div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ChartBarIcon className="h-8 w-8 text-yellow-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Risk Score</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {analytics.riskScore.toFixed(1)}/10
                  </dd>
                </dl>
              </div>
            </div>
            <div className="mt-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-yellow-600 h-2 rounded-full" 
                  style={{ width: `${(analytics.riskScore / 10) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ChartPieIcon className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Sharpe Ratio</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {analytics.sharpeRatio.toFixed(2)}
                  </dd>
                </dl>
              </div>
            </div>
            <div className="mt-2">
              <div className="text-sm text-gray-500">Risk-adjusted return</div>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Chart */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Portfolio Performance</h3>
        </div>
        <div className="p-6">
          <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
            <div className="text-center text-gray-500">
              <ChartBarIcon className="h-12 w-12 mx-auto mb-2" />
              <p>Real-time performance chart would be displayed here</p>
              <p className="text-sm">Integration with charting library needed</p>
            </div>
          </div>
        </div>
      </div>

      {/* Asset Allocation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Asset Allocation</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {assetAllocation.map((asset, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`w-4 h-4 rounded-full ${asset.color} mr-3`}></div>
                    <span className="text-sm font-medium text-gray-900">{asset.name}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">
                      {formatCurrency(asset.value)}
                    </div>
                    <div className="text-xs text-gray-500">{asset.percentage}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Market Overview */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Market Overview</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Total Value Locked</span>
                <span className="text-sm font-medium text-gray-900">
                  {formatCurrency(marketData.totalValueLocked)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Active Users</span>
                <span className="text-sm font-medium text-gray-900">
                  {marketData.activeUsers.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Total Trades</span>
                <span className="text-sm font-medium text-gray-900">
                  {marketData.totalTrades.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Average APY</span>
                <span className="text-sm font-medium text-gray-900">
                  {marketData.averageApy}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Performance Metrics</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="text-center">
              <div className={`text-2xl font-bold ${getChangeColor(analytics.weeklyChange)}`}>
                {formatPercentage(analytics.weeklyChange)}
              </div>
              <div className="text-sm text-gray-500">1 Week</div>
            </div>
            <div className="text-center">
              <div className={`text-2xl font-bold ${getChangeColor(analytics.monthlyChange)}`}>
                {formatPercentage(analytics.monthlyChange)}
              </div>
              <div className="text-sm text-gray-500">1 Month</div>
            </div>
            <div className="text-center">
              <div className={`text-2xl font-bold ${getChangeColor(analytics.yearlyChange)}`}>
                {formatPercentage(analytics.yearlyChange)}
              </div>
              <div className="text-sm text-gray-500">1 Year</div>
            </div>
            <div className="text-center">
              <div className={`text-2xl font-bold ${getChangeColor(analytics.maxDrawdown)}`}>
                {formatPercentage(analytics.maxDrawdown)}
              </div>
              <div className="text-sm text-gray-500">Max Drawdown</div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Trades */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Recent Trades</h3>
        </div>
        <div className="overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Asset
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {recentTrades.map((trade) => (
                <tr key={trade.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      trade.type === 'Buy' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {trade.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {trade.asset}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {trade.amount}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${trade.price.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {trade.timestamp}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      {trade.status}
                    </span>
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
