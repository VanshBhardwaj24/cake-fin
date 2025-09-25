// import { Button } from "flowbite-react";
import { useState } from 'react'
import { useNavigate } from "react-router-dom";
import { Dialog } from '@headlessui/react'
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline'
import { CloudArrowUpIcon, LockClosedIcon, ServerIcon, ChartBarIcon, ShieldCheckIcon, ClockIcon, CurrencyDollarIcon, UserGroupIcon, CogIcon, ChartPieIcon } from '@heroicons/react/20/solid'

const navigation = [
  { name: 'Home', href: '/' },
  { name: 'Dashboard', href: '/dashboard-home' },
  { name: 'Portfolio', href: '/investment-portfolio' },
  { name: 'Projects', href: '/projects' },
  { name: 'Calendar', href: '/calendar' },
  { name: 'Reports', href: '/reports' },
  { name: 'Get Started', href: '/get-started' },
]

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navigate = useNavigate();

  return (
    <>
     <div className="bg-gray-300 gradient-background gradient-animation">
      <header className="absolute inset-x-0 top-0 z-50">
        <nav className="flex items-center justify-between p-6 lg:px-8" aria-label="Global">
          <div className="flex lg:flex-1">
            <button onClick={()=>navigate('/')} className="-m-1.5 p-1.5">
              <span className="sr-only">Your Company</span>
              🧁
              {/* <img
                className="h-8 w-auto"
                src="https://tailwindui.com/img/logos/mark.svg?color=indigo&shade=600"
                alt=""
              /> */}
            </button>
          </div>
          <div className="flex lg:hidden">
            <button
              type="button"
              className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5 text-gray-700"
              onClick={() => setMobileMenuOpen(true)}
            >
              <span className="sr-only">Open main menu</span>
              <Bars3Icon className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
          <div className="hidden lg:flex lg:gap-x-12">
            {navigation.map((item) => (
              <button key={item.name} onClick={()=>navigate(item.href)} className="text-sm font-semibold leading-6 text-gray-900">
                {item.name}
              </button>
            ))}
          </div>
          <div className="hidden lg:flex lg:flex-1 lg:justify-end">
            <button onClick={()=>navigate('/get-started')} className="text-sm font-semibold leading-6 text-gray-900">
              Log in <span aria-hidden="true">&rarr;</span>
            </button>
          </div>
        </nav>
        <Dialog as="div" className="lg:hidden" open={mobileMenuOpen} onClose={setMobileMenuOpen}>
          <div className="fixed inset-0 z-50" />
          <Dialog.Panel className="fixed inset-y-0 right-0 z-50 w-full overflow-y-auto bg-white px-6 py-6 sm:max-w-sm sm:ring-1 sm:ring-gray-900/10">
            <div className="flex items-center justify-between">
              <button onClick={()=>navigate('/')} className="-m-1.5 p-1.5">
                <span className="sr-only">Your Company</span>
                <img
                  className="h-8 w-auto"
                  src="https://tailwindui.com/img/logos/mark.svg?color=indigo&shade=600"
                  alt=""
                />
              </button>
              <button
                type="button"
                className="-m-2.5 rounded-md p-2.5 text-gray-700"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="sr-only">Close menu</span>
                <XMarkIcon className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-6 flow-root">
              <div className="-my-6 divide-y divide-gray-500/10">
                <div className="space-y-2 py-6">
                  {navigation.map((item) => (
                    <button
                      key={item.name}
                      onClick={()=>{setMobileMenuOpen(false); navigate(item.href)}}
                      className="-mx-3 block rounded-lg px-3 py-2 text-base font-semibold leading-7 text-gray-900 hover:bg-gray-50 text-left w-full"
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
                <div className="py-6">
                  <button
                    onClick={()=>{setMobileMenuOpen(false); navigate('/get-started')}}
                    className="-mx-3 block rounded-lg px-3 py-2.5 text-base font-semibold leading-7 text-gray-900 hover:bg-gray-50 w-full text-left"
                  >
                    Log in
                  </button>
                </div>
              </div>
            </div>
          </Dialog.Panel>
        </Dialog>
      </header>

      <div className="relative isolate px-6 pt-14 lg:px-8">
        <div
          className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80"
          aria-hidden="true"
        >
          <div
            className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"
            style={{
              clipPath:
                'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)',
            }}
          />
        </div>
        <div className="mx-auto max-w-4xl py-32 sm:py-48 lg:py-56">
          <div className="hidden sm:mb-8 sm:flex sm:justify-center">
            <div className="relative rounded-full px-4 py-2 text-sm leading-6 text-gray-600 ring-1 ring-gray-900/10 hover:ring-gray-900/20 bg-white/80 backdrop-blur-sm">
              <button onClick={()=>navigate('/get-started')} className="font-semibold text-indigo-600">
                <span className="absolute inset-0" aria-hidden="true" />
                New: Enhanced Dashboard & Project Management
              </button>
            </div>
          </div>
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl lg:text-7xl">
              Making DeFi on Aptos a piece of 
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600"> Cake</span>
              <span className="text-4xl sm:text-6xl lg:text-7xl">🧁</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-600 max-w-3xl mx-auto">
              Simplifies decentralized finance (DeFi) on the Aptos blockchain, providing accessibility to both beginners and seasoned investors through user-friendly features and protocols like token baskets, automatic portfolio rebalancer, and the Index Fund Protocol.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
              <button
                onClick={()=>{navigate(`/get-started`)}}
                className="w-full sm:w-auto rounded-md bg-indigo-600 px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition-all duration-200"
              >
                Get Started Free
              </button>
              <button 
                onClick={()=>navigate('/dashboard-home')} 
                className="w-full sm:w-auto text-base font-semibold leading-6 text-gray-900 hover:text-indigo-600 transition-colors duration-200"
              >
                View Dashboard <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>
        <div
          className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]"
          aria-hidden="true"
        >
          <div
            className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]"
            style={{
              clipPath:
                'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)',
            }}
          />
        </div>
        
      </div>

      
      
    </div>
    <Features/>
    
    </>
   
  )
}

// Features data
const features = [
  {
    name: 'Token Baskets',
    description: 'Easily invest in pre-built or custom baskets of assets with just one click, tailored to your investment strategies and risk profiles.',
    icon: CloudArrowUpIcon,
    color: 'bg-blue-500',
    stats: '50+ Pre-built Baskets'
  },
  {
    name: 'Automatic Portfolio Rebalancer',
    description: 'Set your desired asset allocations and let Cake Finance handle the rest. Our protocol automatically rebalances your portfolio over time, ensuring optimal performance without any hassle.',
    icon: LockClosedIcon,
    color: 'bg-green-500',
    stats: '24/7 Automated'
  },
  {
    name: 'Index Fund Protocol',
    description: 'Seamlessly create or invest in funds managed by experts, allowing you to profit while you sleep. Deposit APT into a fund of your choice, and our protocol will handle the rest, providing you with proportionate Index tokens representing your share.',
    icon: ServerIcon,
    color: 'bg-purple-500',
    stats: 'Expert Managed'
  },
  {
    name: 'Real-time Analytics',
    description: 'Comprehensive dashboard with real-time portfolio tracking, performance metrics, and detailed analytics to help you make informed investment decisions.',
    icon: ChartBarIcon,
    color: 'bg-orange-500',
    stats: 'Live Updates'
  },
  {
    name: 'Advanced Security',
    description: 'Built on Aptos blockchain with enterprise-grade security features, multi-signature support, and smart contract audits to protect your investments.',
    icon: ShieldCheckIcon,
    color: 'bg-red-500',
    stats: '100% Secure'
  },
  {
    name: 'Project Management',
    description: 'Track your investment projects, set milestones, manage tasks, and collaborate with your team through our integrated project management tools.',
    icon: UserGroupIcon,
    color: 'bg-indigo-500',
    stats: 'Team Collaboration'
  }
]


const additionalFeatures = [
  {
    title: 'Smart Contract Integration',
    description: 'Seamlessly integrated with Aptos smart contracts for secure and efficient transactions.',
    icon: CogIcon
  },
  {
    title: 'Portfolio Diversification',
    description: 'Advanced algorithms help diversify your portfolio across multiple asset classes and risk levels.',
    icon: ChartPieIcon
  },
  {
    title: 'Instant Liquidity',
    description: 'Access your funds instantly with our high-liquidity pools and efficient swap mechanisms.',
    icon: ClockIcon
  },
  {
    title: 'Low Fees',
    description: 'Competitive fee structure with transparent pricing and no hidden costs.',
    icon: CurrencyDollarIcon
  }
]

export function Features() {
  return (
    <div className="bg-gray-300 gradient-background gradient-animation">
      {/* Stats Section */}
      <div className="">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          
          
        </div>
      </div>

      {/* Main Features Section */}
      {/* <div className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-base font-semibold leading-7 text-indigo-600">Everything you need</h2>
            <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Complete DeFi Investment Platform
            </p>
            <p className="mt-6 text-lg leading-8 text-gray-600 max-w-3xl mx-auto">
              From simple token swaps to complex portfolio management, Cake Finance provides all the tools you need to succeed in DeFi on Aptos.
            </p>
          </div>

          {/* Feature Grid */}
          {/* <div className="mt-20 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div key={feature.name} className="relative group">
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300 group-hover:border-indigo-300">
                  <div className="flex items-center mb-4">
                    <div className={`p-3 rounded-lg ${feature.color} text-white`}>
                      <feature.icon className="h-6 w-6" />
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-semibold text-gray-900">{feature.name}</h3>
                      <p className="text-sm text-indigo-600 font-medium">{feature.stats}</p>
                    </div>
                  </div>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                </div>
              </div>
            ))} */}
          {/*    */}
        {/* </div>
      </div> */} 

      {/* Additional Features Section */}
      <div className="bg-gray-300 gradient-background gradient-animation">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Why Choose Cake Finance?
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              Built for the Aptos ecosystem with cutting-edge technology and user-friendly design
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {additionalFeatures.map((feature, index) => (
              <div key={feature.title} className="text-center group">
                <div className="mx-auto w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center group-hover:bg-indigo-200 transition-colors duration-300">
                  <feature.icon className="h-8 w-8 text-indigo-600" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-gray-900">{feature.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gray-300 gradient-background gradient-animation ">
        <div><br /> <br /> <br />  </div>
      </div>  
    </div>
  )
}




