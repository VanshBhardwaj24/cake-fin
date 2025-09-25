import { Fragment, useState } from 'react'
import { Disclosure, Menu, Transition } from '@headlessui/react'
import { useNavigate } from 'react-router-dom'
import { Bars3Icon, BellIcon, XMarkIcon, PlusIcon, CalendarIcon, ChartBarIcon, UserGroupIcon } from '@heroicons/react/24/outline'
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
  { name: 'Projects', href: '/projects', current: true },
  { name: 'Calendar', href: '/calendar', current: false },
  { name: 'Reports', href: '#', current: false },
]

const userNavigation = [
  { name: 'Your Profile', href: '/dashboard-home#profile' },
  { name: 'Settings', href: '/dashboard-home' },
  { name: 'Sign out', href: '/' },
]

// Mock project data
const projects = [
  {
    id: 1,
    name: 'DeFi Yield Farming Strategy',
    description: 'Research and implement automated yield farming across multiple protocols',
    status: 'In Progress',
    priority: 'High',
    progress: 65,
    startDate: '2024-11-01',
    endDate: '2024-12-31',
    team: ['Alice Johnson', 'Bob Smith'],
    budget: 50000,
    spent: 32000,
    tags: ['DeFi', 'Yield Farming', 'Automation']
  },
  {
    id: 2,
    name: 'Portfolio Rebalancing Algorithm',
    description: 'Develop smart contract for automatic portfolio rebalancing based on market conditions',
    status: 'Planning',
    priority: 'Medium',
    progress: 25,
    startDate: '2024-12-01',
    endDate: '2025-02-28',
    team: ['Charlie Brown'],
    budget: 30000,
    spent: 7500,
    tags: ['Smart Contracts', 'Algorithm', 'Rebalancing']
  },
  {
    id: 3,
    name: 'Risk Assessment Dashboard',
    description: 'Create comprehensive risk analysis tools for investment decisions',
    status: 'Completed',
    priority: 'Low',
    progress: 100,
    startDate: '2024-10-01',
    endDate: '2024-11-30',
    team: ['Diana Prince', 'Eve Wilson'],
    budget: 25000,
    spent: 25000,
    tags: ['Analytics', 'Risk Management', 'Dashboard']
  }
]

const tasks = [
  {
    id: 1,
    projectId: 1,
    title: 'Research yield farming protocols',
    description: 'Analyze APY rates and risks across different DeFi platforms',
    status: 'Completed',
    assignee: 'Alice Johnson',
    dueDate: '2024-11-15',
    priority: 'High'
  },
  {
    id: 2,
    projectId: 1,
    title: 'Implement automated harvesting',
    description: 'Build smart contract for automatic reward collection',
    status: 'In Progress',
    assignee: 'Bob Smith',
    dueDate: '2024-12-10',
    priority: 'High'
  },
  {
    id: 3,
    projectId: 2,
    title: 'Design rebalancing logic',
    description: 'Define mathematical models for portfolio rebalancing',
    status: 'To Do',
    assignee: 'Charlie Brown',
    dueDate: '2024-12-20',
    priority: 'Medium'
  }
]

function classNames(...classes) {
  return classes.filter(Boolean).join(' ')
}

function getStatusColor(status) {
  switch (status) {
    case 'Completed':
      return 'bg-green-100 text-green-800'
    case 'In Progress':
      return 'bg-blue-100 text-blue-800'
    case 'Planning':
      return 'bg-yellow-100 text-yellow-800'
    case 'To Do':
      return 'bg-gray-100 text-gray-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

function getPriorityColor(priority) {
  switch (priority) {
    case 'High':
      return 'bg-red-100 text-red-800'
    case 'Medium':
      return 'bg-yellow-100 text-yellow-800'
    case 'Low':
      return 'bg-green-100 text-green-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

export default function Projects() {
  const navigate = useNavigate()
  const { connected } = useWallet()
  const [activeTab, setActiveTab] = useState('projects')
  const [showCreateModal, setShowCreateModal] = useState(false)

  if (!connected) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Please connect your wallet</h2>
          <p className="mt-2 text-gray-600">You need to connect your wallet to access projects</p>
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
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Projects</h1>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              New Project
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl py-6 sm:px-6 lg:px-8">
        {/* Tab Navigation */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('projects')}
              className={classNames(
                activeTab === 'projects'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
                'whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm'
              )}
            >
              Projects
            </button>
            <button
              onClick={() => setActiveTab('tasks')}
              className={classNames(
                activeTab === 'tasks'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
                'whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm'
              )}
            >
              Tasks
            </button>
          </nav>
        </div>

        {/* Projects Tab */}
        {activeTab === 'projects' && (
          <div className="mt-8">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <div key={project.id} className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-medium text-gray-900">{project.name}</h3>
                      <span className={classNames(
                        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                        getStatusColor(project.status)
                      )}>
                        {project.status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-gray-600">{project.description}</p>
                    
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <span>Progress</span>
                        <span>{project.progress}%</span>
                      </div>
                      <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-indigo-600 h-2 rounded-full" 
                          style={{ width: `${project.progress}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center">
                          <CalendarIcon className="h-4 w-4 mr-1" />
                          {project.endDate}
                        </div>
                        <div className="flex items-center">
                          <UserGroupIcon className="h-4 w-4 mr-1" />
                          {project.team.length}
                        </div>
                      </div>
                      <span className={classNames(
                        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                        getPriorityColor(project.priority)
                      )}>
                        {project.priority}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="mt-4 flex items-center justify-between text-sm">
                      <div className="text-gray-500">
                        Budget: ${project.budget.toLocaleString()}
                      </div>
                      <div className="text-gray-900 font-medium">
                        Spent: ${project.spent.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tasks Tab */}
        {activeTab === 'tasks' && (
          <div className="mt-8">
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
              <ul className="divide-y divide-gray-200">
                {tasks.map((task) => (
                  <li key={task.id}>
                    <div className="px-4 py-4 flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                            <span className="text-sm font-medium text-gray-600">
                              {task.assignee.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="flex items-center">
                            <h3 className="text-sm font-medium text-gray-900">{task.title}</h3>
                            <span className={classNames(
                              'ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                              getStatusColor(task.status)
                            )}>
                              {task.status}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500">{task.description}</p>
                          <div className="mt-1 flex items-center text-xs text-gray-500">
                            <span>Assigned to {task.assignee}</span>
                            <span className="mx-2">•</span>
                            <span>Due {task.dueDate}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={classNames(
                          'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                          getPriorityColor(task.priority)
                        )}>
                          {task.priority}
                        </span>
                        <button className="text-indigo-600 hover:text-indigo-900 text-sm font-medium">
                          Edit
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
