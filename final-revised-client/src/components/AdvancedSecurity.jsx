import React, { useState, useEffect } from 'react';
import { useWallet } from '@aptos-labs/wallet-adapter-react';
import { 
  ShieldCheckIcon, 
  KeyIcon,
  ClockIcon,
  LockClosedIcon
} from '@heroicons/react/24/outline';
import { provider, cupcake_addr, meow_addr, MODULE_NAME } from '../setup/setup';

export default function AdvancedSecurity() {
  const { connected, account, signAndSubmitTransaction } = useWallet();
  const [securitySettings, setSecuritySettings] = useState({
    twoFactorAuth: false,
    biometricAuth: false,
    transactionSigning: true,
    autoLogout: 30, // minutes
    ipWhitelist: [],
    maxTransactionAmount: 10000,
    dailyLimit: 50000,
    emailNotifications: true,
    smsNotifications: false
  });
  const [securityScore, setSecurityScore] = useState(75);
  const [recentActivity] = useState([
    {
      id: 1,
      type: 'Login',
      description: 'Successful login from Chrome on Windows',
      timestamp: '2024-12-15 14:30:25',
      ip: '192.168.1.100',
      location: 'New York, US',
      status: 'Success',
      risk: 'Low'
    },
    {
      id: 2,
      type: 'Transaction',
      description: 'Investment in DeFi Blue Chips basket',
      timestamp: '2024-12-15 13:15:42',
      ip: '192.168.1.100',
      location: 'New York, US',
      status: 'Success',
      risk: 'Low'
    },
    {
      id: 3,
      type: 'Security',
      description: 'Password changed successfully',
      timestamp: '2024-12-15 11:45:18',
      ip: '192.168.1.100',
      location: 'New York, US',
      status: 'Success',
      risk: 'Low'
    },
    {
      id: 4,
      type: 'Login',
      description: 'Failed login attempt from unknown device',
      timestamp: '2024-12-15 10:20:15',
      ip: '203.45.67.89',
      location: 'Unknown',
      status: 'Failed',
      risk: 'High'
    }
  ]);
  const [securityAlerts] = useState([
    {
      id: 1,
      type: 'Suspicious Activity',
      message: 'Unusual login pattern detected from new location',
      severity: 'High',
      timestamp: '2024-12-15 10:20:15',
      resolved: false
    },
    {
      id: 2,
      type: 'Transaction Alert',
      message: 'Large transaction amount detected',
      severity: 'Medium',
      timestamp: '2024-12-15 13:15:42',
      resolved: true
    }
  ]);
  const [isUpdating, setIsUpdating] = useState(false);


  const calculateSecurityScore = () => {
    let score = 0;
    const maxScore = 100;
    
    // Base score
    score += 20;
    
    // Two-factor authentication
    if (securitySettings.twoFactorAuth) score += 20;
    
    // Biometric authentication
    if (securitySettings.biometricAuth) score += 15;
    
    // Transaction signing
    if (securitySettings.transactionSigning) score += 10;
    
    // Auto logout
    if (securitySettings.autoLogout <= 15) score += 10;
    else if (securitySettings.autoLogout <= 30) score += 5;
    
    // IP whitelist
    if (securitySettings.ipWhitelist.length > 0) score += 10;
    
    // Transaction limits
    if (securitySettings.maxTransactionAmount <= 1000) score += 10;
    else if (securitySettings.maxTransactionAmount <= 5000) score += 5;
    
    // Notifications
    if (securitySettings.emailNotifications) score += 5;
    
    setSecurityScore(Math.min(score, maxScore));
  };

  useEffect(() => {
    const loadSettings = async () => {
      try {
        if (!account?.address) return;
        
        const resource = await provider.getAccountResource(
          account.address,
          `${meow_addr}::${MODULE_NAME}::SecuritySettings`
        );
        
        if (resource?.data) {
          setSecuritySettings(resource.data);
        }
      } catch (error) {
        console.log('No security settings found, using defaults');
      }
    };

    const calculateScore = () => {
      let score = 0;
      const maxScore = 100;
      
      // Base score
      score += 20;
      
      // Two-factor authentication
      if (securitySettings.twoFactorAuth) score += 20;
      
      // Biometric authentication
      if (securitySettings.biometricAuth) score += 15;
      
      // Transaction signing
      if (securitySettings.transactionSigning) score += 10;
      
      // Auto logout
      if (securitySettings.autoLogout <= 15) score += 10;
      else if (securitySettings.autoLogout <= 30) score += 5;
      
      // IP whitelist
      if (securitySettings.ipWhitelist.length > 0) score += 10;
      
      // Transaction limits
      if (securitySettings.maxTransactionAmount <= 1000) score += 10;
      else if (securitySettings.maxTransactionAmount <= 5000) score += 5;
      
      // Notifications
      if (securitySettings.emailNotifications) score += 5;
      
      setSecurityScore(Math.min(score, maxScore));
    };

    loadSettings();
    calculateScore();
  }, [account?.address, securitySettings]);

  const updateSecuritySettings = async (newSettings) => {
    if (!connected || !account?.address) {
      alert('Please connect your wallet first');
      return;
    }

    setIsUpdating(true);
    try {
      const payload = {
        type: 'entry_function_payload',
        function: `${cupcake_addr}::${MODULE_NAME}::update_security_settings`,
        type_arguments: [],
        arguments: [
          newSettings.twoFactorAuth,
          newSettings.biometricAuth,
          newSettings.transactionSigning,
          newSettings.autoLogout,
          newSettings.maxTransactionAmount,
          newSettings.dailyLimit,
          newSettings.emailNotifications,
          newSettings.smsNotifications
        ],
      };

      const result = await signAndSubmitTransaction(payload);

      if (result?.hash) {
        await provider.waitForTransaction(result.hash);
        setSecuritySettings(newSettings);
        calculateSecurityScore();
        alert('Security settings updated successfully!');
      }
    } catch (error) {
      console.error('Settings update failed:', error);
      alert(`Settings update failed: ${error.message || 'Unknown error occurred'}`);
    } finally {
      setIsUpdating(false);
    }
  };

  const enableTwoFactorAuth = async () => {
    // In a real implementation, this would generate a QR code and secret
    alert('Two-factor authentication setup would be initiated here');
  };


  const getSecurityScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'Low': return 'text-green-600 bg-green-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'High': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'High': return 'text-red-600 bg-red-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'Low': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Advanced Security</h2>
          <p className="text-gray-600">Protect your investments with enterprise-grade security</p>
        </div>
        <div className={`px-4 py-2 rounded-full text-sm font-medium ${getSecurityScoreColor(securityScore)}`}>
          Security Score: {securityScore}/100
        </div>
      </div>

      {/* Security Overview Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ShieldCheckIcon className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">2FA Status</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {securitySettings.twoFactorAuth ? 'Enabled' : 'Disabled'}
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
                <KeyIcon className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Transaction Signing</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {securitySettings.transactionSigning ? 'Required' : 'Optional'}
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
                <ClockIcon className="h-8 w-8 text-yellow-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Auto Logout</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {securitySettings.autoLogout} min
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
                <LockClosedIcon className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">IP Whitelist</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {securitySettings.ipWhitelist.length} IPs
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Security Settings */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Security Settings</h3>
        </div>
        <div className="p-6">
          <div className="space-y-6">
            {/* Two-Factor Authentication */}
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-medium text-gray-900">Two-Factor Authentication</h4>
                <p className="text-sm text-gray-500">Add an extra layer of security to your account</p>
              </div>
              <div className="flex items-center space-x-3">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  securitySettings.twoFactorAuth ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {securitySettings.twoFactorAuth ? 'Enabled' : 'Disabled'}
                </span>
                <button
                  onClick={enableTwoFactorAuth}
                  className="px-4 py-2 text-sm text-indigo-600 hover:text-indigo-800"
                >
                  {securitySettings.twoFactorAuth ? 'Manage' : 'Enable'}
                </button>
              </div>
            </div>

            {/* Biometric Authentication */}
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-medium text-gray-900">Biometric Authentication</h4>
                <p className="text-sm text-gray-500">Use fingerprint or face recognition for quick access</p>
              </div>
              <div className="flex items-center space-x-3">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  securitySettings.biometricAuth ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {securitySettings.biometricAuth ? 'Enabled' : 'Disabled'}
                </span>
                <button
                  onClick={() => setSecuritySettings(prev => ({ ...prev, biometricAuth: !prev.biometricAuth }))}
                  className="px-4 py-2 text-sm text-indigo-600 hover:text-indigo-800"
                >
                  {securitySettings.biometricAuth ? 'Disable' : 'Enable'}
                </button>
              </div>
            </div>

            {/* Transaction Limits */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Maximum Transaction Amount (APT)
                </label>
                <input
                  type="number"
                  value={securitySettings.maxTransactionAmount}
                  onChange={(e) => setSecuritySettings(prev => ({ 
                    ...prev, 
                    maxTransactionAmount: parseFloat(e.target.value) 
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  min="0"
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Daily Limit (APT)
                </label>
                <input
                  type="number"
                  value={securitySettings.dailyLimit}
                  onChange={(e) => setSecuritySettings(prev => ({ 
                    ...prev, 
                    dailyLimit: parseFloat(e.target.value) 
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  min="0"
                  step="0.01"
                />
              </div>
            </div>

            {/* Auto Logout */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Auto Logout (minutes)
              </label>
              <select
                value={securitySettings.autoLogout}
                onChange={(e) => setSecuritySettings(prev => ({ 
                  ...prev, 
                  autoLogout: parseInt(e.target.value) 
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value={5}>5 minutes</option>
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
                <option value={60}>1 hour</option>
                <option value={120}>2 hours</option>
                <option value={0}>Never</option>
              </select>
            </div>

            {/* Notifications */}
            <div className="space-y-4">
              <h4 className="text-sm font-medium text-gray-900">Security Notifications</h4>
              <div className="space-y-3">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="emailNotifications"
                    checked={securitySettings.emailNotifications}
                    onChange={(e) => setSecuritySettings(prev => ({ 
                      ...prev, 
                      emailNotifications: e.target.checked 
                    }))}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <label htmlFor="emailNotifications" className="ml-2 block text-sm text-gray-900">
                    Email notifications for security events
                  </label>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="smsNotifications"
                    checked={securitySettings.smsNotifications}
                    onChange={(e) => setSecuritySettings(prev => ({ 
                      ...prev, 
                      smsNotifications: e.target.checked 
                    }))}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                    
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="pt-4">
              <button
                onClick={() => updateSecuritySettings(securitySettings)}
                disabled={isUpdating}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUpdating ? 'Updating...' : 'Save Security Settings'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Security Alerts */}
      {securityAlerts.length > 0 && (
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Security Alerts</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {securityAlerts.map((alert) => (
                <div key={alert.id} className={`p-4 rounded-lg border-l-4 ${
                  alert.severity === 'High' ? 'border-red-500 bg-red-50' :
                  alert.severity === 'Medium' ? 'border-yellow-500 bg-yellow-50' :
                  'border-blue-500 bg-blue-50'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">{alert.type}</h4>
                      <p className="text-sm text-gray-600">{alert.message}</p>
                      <p className="text-xs text-gray-500 mt-1">{alert.timestamp}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(alert.severity)}`}>
                        {alert.severity}
                      </span>
                      {!alert.resolved && (
                        <button className="text-sm text-indigo-600 hover:text-indigo-800">
                          Resolve
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
        </div>
        <div className="overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  IP Address
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Risk
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {recentActivity.map((activity) => (
                <tr key={activity.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {activity.type}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {activity.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {activity.ip}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {activity.location}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      activity.status === 'Success' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {activity.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRiskColor(activity.risk)}`}>
                      {activity.risk}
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
