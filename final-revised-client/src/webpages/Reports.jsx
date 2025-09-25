import { Fragment, useState } from 'react'
import { Disclosure, Menu, Transition } from '@headlessui/react'
import { useNavigate } from 'react-router-dom'
import { Bars3Icon, BellIcon, XMarkIcon, ChartBarIcon, DocumentArrowDownIcon, EyeIcon } from '@heroicons/react/24/outline'
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import NotificationDropdown from '../components/NotificationDropdown';

const user = {
  name: 'Tom Cook',
  email: 'tom@example.com',
  imageUrl:
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
}

const navigation = [
  { name: 'Dashboard', href: '/dashboard-home', current: false },
  { name: 'Investment Portfolio', href: '/investment-portfolio', current: false },
  { name: 'Projects', href: '/projects', current: false },
  { name: 'Calendar', href: '/calendar', current: false },
  { name: 'Reports', href: '/reports', current: true },
]

const userNavigation = [
  { name: 'Your Profile', href: '/dashboard-home#profile' },
  { name: 'Settings', href: '/dashboard-home' },
  { name: 'Sign out', href: '/' },
]

// Mock reports data
const reports = [
  {
    id: 1,
    title: 'Portfolio Performance Report',
    description: 'Comprehensive analysis of your investment portfolio performance over the last 30 days',
    type: 'performance',
    date: '2024-12-10',
    status: 'ready',
    features: ['Real-time Analytics', 'Token Baskets'],
    metrics: {
      totalReturn: '+12.5%',
      bestPerformer: 'DeFi Yield Basket',
      worstPerformer: 'Stablecoin Pool',
      riskScore: 'Medium'
    }
  },
  {
    id: 2,
    title: 'Security Audit Report',
    description: 'Detailed security analysis of your portfolio and smart contract interactions',
    type: 'security',
    date: '2024-12-08',
    status: 'ready',
    features: ['Advanced Security', 'Real-time Analytics'],
    metrics: {
      securityScore: '95/100',
      vulnerabilities: 0,
      lastAudit: '2024-12-01',
      riskLevel: 'Low'
    }
  },
  {
    id: 3,
    title: 'Project Progress Report',
    description: 'Status update on all active investment projects and milestones',
    type: 'project',
    date: '2024-12-05',
    status: 'ready',
    features: ['Project Management', 'Real-time Analytics'],
    metrics: {
      activeProjects: 3,
      completedTasks: 15,
      overdueTasks: 1,
      completionRate: '87%'
    }
  },
  {
    id: 4,
    title: 'Rebalancing Analysis',
    description: 'Analysis of automatic portfolio rebalancing performance and recommendations',
    type: 'rebalancing',
    date: '2024-12-03',
    status: 'generating',
    features: ['Automatic Portfolio Rebalancer', 'Real-time Analytics'],
    metrics: {
      rebalances: 4,
      avgGain: '+2.3%',
      efficiency: '94%',
      nextRebalance: '2024-12-15'
    }
  },
  {
    id: 5,
    title: 'Index Fund Performance',
    description: 'Performance analysis of all index funds and expert-managed strategies',
    type: 'index',
    date: '2024-12-01',
    status: 'ready',
    features: ['Index Fund Protocol', 'Real-time Analytics'],
    metrics: {
      totalFunds: 2,
      avgReturn: '+18.5%',
      topFund: 'Crypto Growth Fund',
      totalAUM: '$1.2M'
    }
  }
]

const analytics = {
  portfolioValue: 120000,
  monthlyReturn: 8.2,
  totalTrades: 47,
  successRate: 94.5,
  riskScore: 6.5,
  diversification: 78
}

function classNames(...classes) {
  return classes.filter(Boolean).join(' ')
}

function getReportIcon(type) {
  switch (type) {
    case 'performance':
      return '📊'
    case 'security':
      return '🔒'
    case 'project':
      return '📋'
    case 'rebalancing':
      return '⚖️'
    case 'index':
      return '📈'
    default:
      return '📄'
  }
}

function getStatusColor(status) {
  switch (status) {
    case 'ready':
      return 'bg-green-100 text-green-800'
    case 'generating':
      return 'bg-yellow-100 text-yellow-800'
    case 'error':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

export default function Reports() {
  const navigate = useNavigate()
  const { connected } = useWallet()
  const [selectedReport, setSelectedReport] = useState(null)

  if (!connected) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Please connect your wallet</h2>
          <p className="mt-2 text-gray-600">You need to connect your wallet to access reports</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-full">
      <Disclosure as="nav" className="bg-gray-800">
        {({ open }) => (
          <>
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex h-16 items-center justify-between">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <img
                      className="h-8 w-8"
                      src="https://tailwindui.com/img/logos/mark.svg?color=indigo&shade=500"
                      alt="Your Company"
                    />
                  </div>
                  <div className="hidden md:block">
                    <div className="ml-10 flex items-baseline space-x-4">
                      {navigation.map((item) => (
                        <button
                          key={item.name}
                          onClick={() => navigate(item.href)}
                          className={classNames(
                            item.current
                              ? 'bg-gray-900 text-white'
                              : 'text-gray-300 hover:bg-gray-700 hover:text-white',
                            'rounded-md px-3 py-2 text-sm font-medium'
                          )}
                          aria-current={item.current ? 'page' : undefined}
                        >
                          {item.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="hidden md:block">
                  <div className="ml-4 flex items-center md:ml-6">
                    <NotificationDropdown />

                    <Menu as="div" className="relative ml-3">
                      <div>
                        <Menu.Button className="relative flex max-w-xs items-center rounded-full bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-gray-800">
                          <span className="absolute -inset-1.5" />
                          <span className="sr-only">Open user menu</span>
                          <img className="h-8 w-8 rounded-full" src={user.imageUrl} alt="" />
                        </Menu.Button>
                      </div>
                      <Transition
                        as={Fragment}
                        enter="transition ease-out duration-100"
                        enterFrom="transform opacity-0 scale-95"
                        enterTo="transform opacity-100 scale-100"
                        leave="transition ease-in duration-75"
                        leaveFrom="transform opacity-100 scale-100"
                        leaveTo="transform opacity-0 scale-95"
                      >
                        <Menu.Items className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                          {userNavigation.map((item) => (
                            <Menu.Item key={item.name}>
                              {({ active }) => (
                                <button
                                  onClick={() => navigate(item.href)}
                                  className={classNames(
                                    active ? 'bg-gray-100' : '',
                                    'block px-4 py-2 text-sm text-gray-700 w-full text-left'
                                  )}
                                >
                                  {item.name}
                                </button>
                              )}
                            </Menu.Item>
                          ))}
                        </Menu.Items>
                      </Transition>
                    </Menu>
                  </div>
                </div>
                <div className="-mr-2 flex md:hidden">
                  <Disclosure.Button className="relative inline-flex items-center justify-center rounded-md bg-gray-800 p-2 text-gray-400 hover:bg-gray-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-gray-800">
                    <span className="absolute -inset-0.5" />
                    <span className="sr-only">Open main menu</span>
                    {open ? (
                      <XMarkIcon className="block h-6 w-6" aria-hidden="true" />
                    ) : (
                      <Bars3Icon className="block h-6 w-6" aria-hidden="true" />
                    )}
                  </Disclosure.Button>
                </div>
              </div>
            </div>

            <Disclosure.Panel className="md:hidden">
              <div className="space-y-1 px-2 pb-3 pt-2 sm:px-3">
                {navigation.map((item) => (
                  <Disclosure.Button
                    key={item.name}
                    as="button"
                    onClick={() => navigate(item.href)}
                    className={classNames(
                      item.current ? 'bg-gray-900 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white',
                      'block rounded-md px-3 py-2 text-base font-medium'
                    )}
                    aria-current={item.current ? 'page' : undefined}
                  >
                    {item.name}
                  </Disclosure.Button>
                ))}
              </div>
            </Disclosure.Panel>
          </>
        )}
      </Disclosure>

      <header className="bg-white shadow">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-gray-900">Reports & Analytics</h1>
              <p className="mt-1 text-sm text-gray-500">Comprehensive insights into your DeFi investments</p>
            </div>
            <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
              <ChartBarIcon className="h-4 w-4 mr-2" />
              Generate New Report
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl py-6 sm:px-6 lg:px-8">
        {/* Analytics Overview */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Portfolio Analytics</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-indigo-500 rounded-md flex items-center justify-center">
                      <span className="text-white font-bold text-sm">$</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Portfolio Value</dt>
                      <dd className="text-lg font-medium text-gray-900">${analytics.portfolioValue.toLocaleString()}</dd>
                    </dl>
                  </div>
                </div>
                <div className="mt-2">
                  <div className="flex items-center text-sm text-green-600">
                    <span className="font-medium">+{analytics.monthlyReturn}%</span>
                    <span className="ml-1 text-gray-500">this month</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                      <span className="text-white font-bold text-sm">✓</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Success Rate</dt>
                      <dd className="text-lg font-medium text-gray-900">{analytics.successRate}%</dd>
                    </dl>
                  </div>
                </div>
                <div className="mt-2">
                  <div className="flex items-center text-sm text-gray-500">
                    <span>{analytics.totalTrades} total trades</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-yellow-500 rounded-md flex items-center justify-center">
                      <span className="text-white font-bold text-sm">⚠</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Risk Score</dt>
                      <dd className="text-lg font-medium text-gray-900">{analytics.riskScore}/10</dd>
                    </dl>
                  </div>
                </div>
                <div className="mt-2">
                  <div className="flex items-center text-sm text-gray-500">
                    <span>{analytics.diversification}% diversified</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Reports Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {reports.map((report) => (
            <div key={report.id} className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <span className="text-2xl mr-3">{getReportIcon(report.type)}</span>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{report.title}</h3>
                      <p className="text-sm text-gray-500">{report.date}</p>
                    </div>
                  </div>
                  <span className={classNames(
                    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                    getStatusColor(report.status)
                  )}>
                    {report.status}
                  </span>
                </div>
                
                <p className="text-sm text-gray-600 mb-4">{report.description}</p>
                
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Key Metrics:</h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {Object.entries(report.metrics).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span className="text-gray-500 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}:</span>
                        <span className="font-medium text-gray-900">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Features Used:</h4>
                  <div className="flex flex-wrap gap-1">
                    {report.features.map((feature) => (
                      <span
                        key={feature}
                        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <button
                    onClick={() => setSelectedReport(report)}
                    className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    <EyeIcon className="h-4 w-4 mr-2" />
                    View Details
                  </button>
                  {report.status === 'ready' && (
                    <button className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                      <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
                      Download
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
