import { useRole } from './useRole'
import { useEffect, useMemo, useState } from 'react'
import { fakeApi } from './fakeApi'

import {
  parseMoneyToPaise,
  formatINR,
  groupByIndiaWeek,
} from './moneyUtils'

function MoneyTab({ vendor }) {
  const { role } = useRole()

  const [money, setMoney] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let isCurrent = true

    Promise.resolve().then(() => {
      if (!isCurrent) return

      setLoading(true)
      setError('')
      setMoney(null)

      fakeApi(vendor)
        .then((data) => {
          if (isCurrent) {
            setMoney(data.money || {})
            setLoading(false)
          }
        })
        .catch((err) => {
          if (isCurrent) {
            setError(err.message)
            setLoading(false)
          }
        })
    })

    return () => {
      isCurrent = false
    }
  }, [vendor, retryCount])

  const transactions = useMemo(
    () => money?.transactions || [],
    [money]
  )

  const weeklyGroups = useMemo(
    () => groupByIndiaWeek(transactions),
    [transactions]
  )

  if (role !== 'Admin' && role !== 'Finance') {
    return (
      <div className="bg-red-50 text-red-700 p-5 rounded-lg">
        You don't have permission to view financial information.
      </div>
    )
  }

  if (loading) {
    return <p className="p-5 text-blue-600">Loading money details...</p>
  }

  if (error) {
    return (
      <div className="p-5 bg-red-50 text-red-700 rounded-lg">
        <p>{error}</p>
        <button
          onClick={() => setRetryCount(count => count + 1)}
          className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg"
        >
          Try Again
        </button>
      </div>
    )
  }

  const summary = [
    { title: 'Total Earnings', value: money?.totalEarnings || 0 },
    { title: 'Pending Payout', value: money?.pendingPayout || 0 },
    { title: 'Paid Amount', value: money?.paidAmount || 0 },
  ]

  const weeks = Object.entries(weeklyGroups).sort(
    ([a], [b]) => b.localeCompare(a)
  )

  return (
    <div className="bg-white rounded-xl border p-5">
      <h2 className="text-xl font-bold mb-5">Money Details</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {summary.map(item => (
          <div key={item.title} className="border rounded-lg p-4 bg-slate-50">
            <p className="text-sm text-slate-500">{item.title}</p>
            <p className="text-xl font-bold mt-2">
              ₹{Number(item.value).toLocaleString('en-IN')}
            </p>
          </div>
        ))}
      </div>

      <h3 className="font-semibold mb-4">Weekly Payouts</h3>

      {weeks.length === 0 ? (
        <p className="text-gray-500">No transactions available.</p>
      ) : (
        <div className="space-y-3">
          {weeks.map(([weekStart, items]) => {
            const totalPaise = items.reduce(
              (total, item) => total + parseMoneyToPaise(item.amount),
              0
            )

            return (
              <details key={weekStart} className="border rounded-lg p-4">
                <summary className="cursor-pointer font-semibold">
                  Week starting {weekStart}
                  <span className="float-right">
                    {formatINR(totalPaise)}
                  </span>
                </summary>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="p-3">Transaction ID</th>
                        <th className="p-3">Date</th>
                        <th className="p-3">Description</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {items.map((item, index) => {
                        const amount = parseMoneyToPaise(item.amount)

                        return (
                          <tr key={item.id || index} className="border-t">
                            <td className="p-3">{item.id}</td>
                            <td className="p-3">{item.date}</td>
                            <td className="p-3">{item.description}</td>
                            <td className={`p-3 ${amount < 0 ? 'text-red-600 font-semibold' : ''}`}>
                              {formatINR(amount)}
                            </td>
                            <td className="p-3">
                              {item.status}
                              {item.reason && (
                                <p className="text-red-600 text-xs">
                                  {item.reason}
                                </p>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </details>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default MoneyTab
