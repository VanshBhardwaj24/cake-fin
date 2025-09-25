import { Fragment, useState } from 'react'
import { Disclosure, Menu, Transition } from '@headlessui/react'
import { useNavigate } from 'react-router-dom'
import { Bars3Icon, BellIcon, XMarkIcon, PlusIcon, CalendarIcon, ClockIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline'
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
  { name: 'Calendar', href: '/calendar', current: true },
  { name: 'Reports', href: '#', current: false },
]

const userNavigation = [
  { name: 'Your Profile', href: '/dashboard-home#profile' },
  { name: 'Settings', href: '/dashboard-home' },
  { name: 'Sign out', href: '/' },
]

// Mock calendar data
const events = [
  {
    id: 1,
    title: 'Portfolio Rebalancing',
    type: 'rebalance',
    date: '2024-12-15',
    time: '09:00',
    description: 'Automatic rebalancing of DeFi yield farming portfolio',
    status: 'scheduled',
    priority: 'high'
  },
  {
    id: 2,
    title: 'Project Review Meeting',
    type: 'meeting',
    date: '2024-12-18',
    time: '14:00',
    description: 'Review progress on DeFi yield farming strategy project',
    status: 'scheduled',
    priority: 'medium'
  },
  {
    id: 3,
    title: 'Risk Assessment Due',
    type: 'deadline',
    date: '2024-12-20',
    time: '17:00',
    description: 'Submit quarterly risk assessment report',
    status: 'pending',
    priority: 'high'
  },
  {
    id: 4,
    title: 'Investment Strategy Call',
    type: 'call',
    date: '2024-12-22',
    time: '10:30',
    description: 'Discuss Q1 2025 investment strategy with team',
    status: 'scheduled',
    priority: 'medium'
  },
  {
    id: 5,
    title: 'Token Vesting Release',
    type: 'vesting',
    date: '2024-12-25',
    time: '00:00',
    description: 'APT tokens from staking rewards become available',
    status: 'scheduled',
    priority: 'low'
  }
]

const milestones = [
  {
    id: 1,
    title: 'DeFi Strategy Launch',
    date: '2024-12-01',
    status: 'completed',
    description: 'Successfully launched automated yield farming strategy'
  },
  {
    id: 2,
    title: 'Portfolio Optimization',
    date: '2024-12-15',
    status: 'upcoming',
    description: 'Implement advanced portfolio rebalancing algorithm'
  },
  {
    id: 3,
    title: 'Risk Dashboard Release',
    date: '2025-01-15',
    status: 'planned',
    description: 'Launch comprehensive risk assessment dashboard'
  }
]

function classNames(...classes) {
  return classes.filter(Boolean).join(' ')
}

function getEventTypeColor(type) {
  switch (type) {
    case 'rebalance':
      return 'bg-blue-100 text-blue-800'
    case 'meeting':
      return 'bg-green-100 text-green-800'
    case 'deadline':
      return 'bg-red-100 text-red-800'
    case 'call':
      return 'bg-purple-100 text-purple-800'
    case 'vesting':
      return 'bg-yellow-100 text-yellow-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

function getPriorityColor(priority) {
  switch (priority) {
    case 'high':
      return 'bg-red-100 text-red-800'
    case 'medium':
      return 'bg-yellow-100 text-yellow-800'
    case 'low':
      return 'bg-green-100 text-green-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

function getMilestoneStatusColor(status) {
  switch (status) {
    case 'completed':
      return 'bg-green-100 text-green-800'
    case 'upcoming':
      return 'bg-blue-100 text-blue-800'
    case 'planned':
      return 'bg-gray-100 text-gray-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

export default function Calendar() {
  const navigate = useNavigate()
  const { connected } = useWallet()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [view, setView] = useState('month') // month, week, day
  const [showCreateModal, setShowCreateModal] = useState(false)

  if (!connected) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Please connect your wallet</h2>
          <p className="mt-2 text-gray-600">You need to connect your wallet to access calendar</p>
        </div>
      </div>
    )
  }

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
  }

  const getDaysInMonth = (date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()
    
    const days = []
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day))
    }
    
    return days
  }

  const getEventsForDate = (date) => {
    if (!date) return []
    const dateStr = date.toISOString().split('T')[0]
    return events.filter(event => event.date === dateStr)
  }

  const navigateMonth = (direction) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      newDate.setMonth(prev.getMonth() + direction)
      return newDate
    })
  }

  const days = getDaysInMonth(currentDate)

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
              <h1 className="text-3xl font-bold tracking-tight text-gray-900">Calendar</h1>
              <p className="mt-1 text-sm text-gray-500">Manage your investment events and milestones</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex rounded-md shadow-sm">
                <button
                  onClick={() => setView('month')}
                  className={classNames(
                    view === 'month' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700',
                    'px-4 py-2 text-sm font-medium border border-gray-300 rounded-l-md hover:bg-gray-50'
                  )}
                >
                  Month
                </button>
                <button
                  onClick={() => setView('week')}
                  className={classNames(
                    view === 'week' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700',
                    'px-4 py-2 text-sm font-medium border-t border-b border-gray-300 hover:bg-gray-50'
                  )}
                >
                  Week
                </button>
                <button
                  onClick={() => setView('day')}
                  className={classNames(
                    view === 'day' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700',
                    'px-4 py-2 text-sm font-medium border border-gray-300 rounded-r-md hover:bg-gray-50'
                  )}
                >
                  Day
                </button>
              </div>
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                New Event
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Calendar View */}
          <div className="lg:col-span-3">
            <div className="bg-white shadow rounded-lg">
              {/* Calendar Header */}
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">
                    {formatDate(currentDate)}
                  </h2>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => navigateMonth(-1)}
                      className="p-2 text-gray-400 hover:text-gray-600"
                    >
                      <ChevronLeftIcon className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => setCurrentDate(new Date())}
                      className="px-3 py-1 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                    >
                      Today
                    </button>
                    <button
                      onClick={() => navigateMonth(1)}
                      className="p-2 text-gray-400 hover:text-gray-600"
                    >
                      <ChevronRightIcon className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Calendar Grid */}
              <div className="p-6">
                <div className="grid grid-cols-7 gap-1">
                  {/* Day headers */}
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                    <div key={day} className="py-2 text-center text-sm font-medium text-gray-500">
                      {day}
                    </div>
                  ))}
                  
                  {/* Calendar days */}
                  {days.map((day, index) => {
                    const dayEvents = getEventsForDate(day)
                    const isToday = day && day.toDateString() === new Date().toDateString()
                    
                    return (
                      <div
                        key={index}
                        className={classNames(
                          'min-h-[100px] p-2 border border-gray-200',
                          day ? 'bg-white' : 'bg-gray-50',
                          isToday ? 'bg-indigo-50 border-indigo-200' : ''
                        )}
                      >
                        {day && (
                          <>
                            <div className={classNames(
                              'text-sm font-medium mb-1',
                              isToday ? 'text-indigo-600' : 'text-gray-900'
                            )}>
                              {day.getDate()}
                            </div>
                            <div className="space-y-1">
                              {dayEvents.slice(0, 2).map((event) => (
                                <div
                                  key={event.id}
                                  className={classNames(
                                    'text-xs px-2 py-1 rounded truncate',
                                    getEventTypeColor(event.type)
                                  )}
                                >
                                  {event.title}
                                </div>
                              ))}
                              {dayEvents.length > 2 && (
                                <div className="text-xs text-gray-500">
                                  +{dayEvents.length - 2} more
                                </div>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Upcoming Events */}
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Upcoming Events</h3>
              <div className="space-y-3">
                {events.slice(0, 5).map((event) => (
                  <div key={event.id} className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className={classNames(
                        'w-3 h-3 rounded-full mt-1',
                        getEventTypeColor(event.type).split(' ')[0]
                      )}></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">{event.title}</p>
                      <p className="text-xs text-gray-500">{event.date} at {event.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Investment Milestones */}
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Investment Milestones</h3>
              <div className="space-y-3">
                {milestones.map((milestone) => (
                  <div key={milestone.id} className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className={classNames(
                        'w-3 h-3 rounded-full mt-1',
                        getMilestoneStatusColor(milestone.status).split(' ')[0]
                      )}></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">{milestone.title}</p>
                      <p className="text-xs text-gray-500">{milestone.date}</p>
                      <p className="text-xs text-gray-600 mt-1">{milestone.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
