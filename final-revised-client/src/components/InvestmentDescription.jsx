import React from 'react'
import { ChartPieIcon, PencilSquareIcon, ArrowPathIcon, BanknotesIcon } from '@heroicons/react/24/outline'
import { useWallet } from '@aptos-labs/wallet-adapter-react'
import { cupcake_addr, MODULE_NAME, provider } from '../setup/setup'

export default function InvestmentDescription() {
  const { connected, connect, signAndSubmitTransaction, account } = useWallet()
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  // Mock data; replace with real props/state when wiring to backend
  const basketId = '#CupcakFin01'
  const status = 'Active'
  const createdAt = 'Aug 15, 2025'
  const totalUsd = 120000
  const [totalApt, setTotalApt] = React.useState(0)
  const change24h = { pct: 2.5, amountUsd: 2926 }
  const distribution = [
    { symbol: 'BTC', name: 'Bitcoin', percent: 45, color: '#f59e0b', usd: 54000 },
    { symbol: 'ETH', name: 'Ethereum', percent: 30, color: '#6366f1', usd: 36000 },
    { symbol: 'APT', name: 'Aptos', percent: 25, color: '#10b981', usd: 30000 },
  ]

  const specs = [
    { label: 'Frequency', value: 'Automatic, every 30 days' },
    { label: 'Deviation Threshold', value: 'Rebalance if any asset deviates by > 5%' },
    { label: 'Target Allocation', value: 'View Target Allocation' },
  ]

  const history = [
    { date: 'Sep 24, 2025', action: 'Automatic Rebalance Triggered', summary: 'Sold 0.5 ETH, Bought 0.02 BTC', status: 'Completed' },
    { date: 'Sep 10, 2025', action: 'Manual Rebalance', summary: 'Trimmed BTC by 1%, added to APT', status: 'Completed' },
  ]

  const radius = 42
  const circumference = 2 * Math.PI * radius
  let offsetAcc = 0

  React.useEffect(() => {
    const loadAptBalance = async () => {
      try {
        if (!account?.address) return
        const resource = await provider.getAccountResource(
          account.address,
          '0x1::coin::CoinStore<0x1::aptos_coin::AptosCoin>'
        )
        const raw = resource?.data?.coin?.value
        const apt = raw ? Number(raw) / 1e8 : 0
        setTotalApt(apt)
      } catch (_e) {
        setTotalApt(0)
      }
    }
    loadAptBalance()
  }, [account?.address])

  return (
    <div className="w-full space-y-6">
      {/* Header Card */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Cake Financial Basket</h2>
          <div className="mt-2 flex items-center gap-3 text-sm text-gray-600">
            <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
              <span className="h-2 w-2 rounded-full bg-green-600" /> {status}
            </span>
            <span className="hidden sm:inline-block">{basketId}</span>
            <span className="hidden sm:inline-block">Created: {createdAt}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="inline-flex items-center gap-2 rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50">
            <PencilSquareIcon className="h-5 w-5 text-gray-500" /> Edit Basket
          </button>
          <button type="button" className="inline-flex items-center gap-2 rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50">
            <BanknotesIcon className="h-5 w-5 text-gray-500" /> Withdraw
          </button>
          <button
            type="button"
            onClick={async () => {
              try {
                if (!connected) {
                  await connect();
                  return;
                }
                setIsSubmitting(true)
                // Validate module and entry function exist before submitting
                try {
                  const mod = await provider.getAccountModule(cupcake_addr, MODULE_NAME)
                  const exposed = mod?.abi?.exposed_functions || []
                  const hasEntry = exposed.some((f) => f.name === 'rebalance' && f.is_entry === true)
                  if (!hasEntry) {
                    throw new Error(`Entry function not found for ${cupcake_addr}::${MODULE_NAME}::rebalance. Check address/module or function visibility.`)
                  }
                } catch (modErr) {
                  throw new Error(modErr?.message || 'Module ABI not found')
                }
                if (!account?.address) {
                  throw new Error('No wallet account')
                }
                const res = await signAndSubmitTransaction({
                  sender: account.address,
                  data: {
                    function: `${cupcake_addr}::${MODULE_NAME}::rebalance`,
                    typeArguments: [],
                    functionArguments: [],
                  },
                })
                if (res?.hash) {
                  try { await provider.waitForTransaction(res.hash) } catch (_) {}
                }
                // eslint-disable-next-line no-alert
                alert(`Rebalance submitted. Hash: ${res?.hash || 'unknown'}`)
              } catch (e) {
                // eslint-disable-next-line no-alert
                alert(`Rebalance failed: ${e?.message || e}`)
              } finally {
                setIsSubmitting(false)
              }
            }}
            disabled={isSubmitting}
            className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-white ${isSubmitting ? 'bg-indigo-300' : 'bg-indigo-600 hover:bg-indigo-500'}`}
          >
            <ArrowPathIcon className="h-5 w-5 text-white" /> {connected ? (isSubmitting ? 'Submitting…' : 'Rebalance Now') : 'Connect Wallet'}
          </button>
        </div>
      </div>

      {/* Snapshot Card */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Total Value */}
        <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-medium text-gray-500">Total Investment Value</h3>
          <div className="mt-2 flex items-end gap-3">
            <div className="text-3xl font-semibold text-gray-900">${totalUsd.toLocaleString()} USD</div>
            <div className="text-sm text-gray-500">{totalApt.toLocaleString()} APT</div>
          </div>
          <div className="mt-2 text-sm font-medium text-green-600">+{change24h.pct}% (${change24h.amountUsd.toLocaleString()}) in last 24h</div>
        </div>

        {/* Distribution */}
        <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-500">Asset Distribution</h3>
            <ChartPieIcon className="h-5 w-5 text-gray-400" />
          </div>
          <div className="mt-4 flex items-center gap-6">
            {/* Donut chart */}
            <svg width="120" height="120" viewBox="0 0 120 120">
              <g transform="translate(60,60)">
                <circle r={radius + 10} fill="white" />
                {distribution.map((d, idx) => {
                  const dash = (d.percent / 100) * circumference
                  const gap = circumference - dash
                  const circle = (
                    <circle
                      key={d.symbol}
                      r={radius}
                      fill="transparent"
                      stroke={d.color}
                      strokeWidth="16"
                      strokeDasharray={`${dash} ${gap}`}
                      strokeDashoffset={-offsetAcc}
                    />
                  )
                  offsetAcc += dash
                  return circle
                })}
                <circle r={radius - 16} fill="white" />
              </g>
            </svg>
            {/* Legend */}
            <div className="flex-1 space-y-3">
              {distribution.map((d) => (
                <div key={d.symbol} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="inline-block h-3 w-3 rounded-sm" style={{ backgroundColor: d.color }} />
                    <span className="text-sm font-medium text-gray-900">{d.name} ({d.symbol})</span>
                  </div>
                  <div className="text-sm tabular-nums text-gray-700">{d.percent}% · ${d.usd.toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Specs / History */}
      <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <button type="button" className="rounded-md bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">Specifications</button>
          <button type="button" className="rounded-md px-3 py-1.5 text-sm font-semibold text-gray-600 ring-1 ring-inset ring-gray-200 hover:bg-gray-50">History</button>
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Spec list */}
          <dl className="divide-y divide-gray-100">
            {specs.map((s) => (
              <div key={s.label} className="grid grid-cols-3 gap-4 py-3">
                <dt className="text-sm font-medium leading-6 text-gray-900">{s.label}</dt>
                <dd className="col-span-2 text-sm leading-6 text-gray-700">{s.value}</dd>
              </div>
            ))}
          </dl>

          {/* History list */}
          <div className="space-y-3">
            {history.map((h) => (
              <div key={`${h.date}-${h.action}`} className="flex items-start justify-between rounded-md border border-gray-200 p-3">
                <div>
                  <div className="text-sm font-medium text-gray-900">{h.action}</div>
                  <div className="text-xs text-gray-500">{h.date}</div>
                  <div className="mt-1 text-sm text-gray-700">{h.summary}</div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">{h.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
