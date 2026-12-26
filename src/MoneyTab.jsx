/* eslint-disable react-hooks/set-state-in-effect */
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

  const requestedWeek = new URLSearchParams(
    window.location.search
  ).get('week')

  const hasAccess = ['Admin', 'Finance'].includes(role)

  useEffect(() => {
    let isCurrent = true

    if (!hasAccess) {
      setMoney(null)
      setError('')
      setLoading(false)

      return () => {
        isCurrent = false
      }
    }

    setLoading(true)
    setError('')
    setMoney(null)

    fakeApi(vendor)
      .then((data) => {
        if (!isCurrent) return

        setMoney(data?.money || {})
        setLoading(false)
      })
      .catch((err) => {
        if (!isCurrent) return

        setError(
          err.message || 'Unable to load financial information.'
        )
        setLoading(false)
      })

    return () => {
      isCurrent = false
    }
  }, [vendor, retryCount, hasAccess])

  const transactions = useMemo(() => {
    return Array.isArray(money?.transactions)
      ? money.transactions
      : []
  }, [money])

  const weeklyGroups = useMemo(
    () => groupByIndiaWeek(transactions),
    [transactions]
  )

  const weeks = useMemo(
    () =>
      Object.entries(weeklyGroups).sort(
        ([a], [b]) => b.localeCompare(a)
      ),
    [weeklyGroups]
  )

  const getPaise = (value) => {
    return parseMoneyToPaise(value ?? 0)
  }

  const summary = [
    {
      title: 'Total Earnings',
      value: money?.totalEarnings ?? 0,
    },
    {
      title: 'Pending Payout',
      value: money?.pendingPayout ?? 0,
    },
    {
      title: 'Paid Amount',
      value: money?.paidAmount ?? 0,
    },
  ]

  if (!hasAccess) {
    return (
      <div
        className="bg-red-50 text-red-700 p-5 rounded-lg"
        role="alert"
      >
        <h2 className="font-bold mb-2">No Access</h2>
        You don't have permission to view financial information.
      </div>
    )
  }

  if (loading) {
    return (
      <p className="p-5 text-blue-600" role="status">
        Loading money details...
      </p>
    )
  }

  if (error) {
    return (
      <div className="p-5 bg-red-50 text-red-700 rounded-lg">
        <p>{error}</p>

        <button
          type="button"
          onClick={() => setRetryCount((count) => count + 1)}
          className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg"
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border p-5">
      <h2 className="text-xl font-bold mb-5">
        Money Details
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {summary.map((item) => (
          <div
            key={item.title}
            className="border rounded-lg p-4 bg-slate-50"
          >
            <p className="text-sm text-slate-500">
              {item.title}
            </p>

            <p className="text-xl font-bold mt-2">
              {formatINR(getPaise(item.value))}
            </p>
          </div>
        ))}
      </div>

      <h3 className="font-semibold mb-4">
        Weekly Payouts (Monday–Sunday)
      </h3>

      {weeks.length === 0 ? (
        <p className="text-gray-500 py-4">
          No transactions available.
        </p>
      ) : (
        <div className="space-y-3">
          {weeks.map(([weekStart, items]) => {
            const totalPaise = items.reduce((total, item) => {
              const hasNet =
                item.netAmount !== undefined &&
                item.netAmount !== null

              const value = hasNet
                ? item.netAmount
                : item.amount

              return total + getPaise(value)
            }, 0)

            return (
              <details
                key={weekStart}
                open={requestedWeek === weekStart}
                className="border rounded-lg p-4"
              >
                <summary className="cursor-pointer font-semibold">
                  Week starting {weekStart}

                  <span
                    className={`float-right ${
                      totalPaise < 0 ? 'text-red-600' : 'text-slate-700'
                    }`}
                  >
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
                        <th className="p-3">Gross</th>
                        <th className="p-3">Commission</th>
                        <th className="p-3">TDS</th>
                        <th className="p-3">Net / Amount</th>
                        <th className="p-3">Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {items.map((item, index) => {
                        const amount = getPaise(item.amount)
                        const gross = getPaise(item.grossAmount)
                        const commission = getPaise(item.commissionAmount)
                        const tds = getPaise(item.tdsAmount)

                        const hasNet =
                          item.netAmount !== undefined &&
                          item.netAmount !== null

                        const hasBreakdown =
                          item.grossAmount !== undefined ||
                          item.commissionAmount !== undefined ||
                          item.tdsAmount !== undefined ||
                          hasNet

                        const displayedAmount = hasNet
                          ? getPaise(item.netAmount)
                          : amount

                        const isFailed =
                          String(item.status || '').toLowerCase() === 'failed'

                        return (
                          <tr
                            key={item.id || `${item.date}-${index}`}
                            className="border-t"
                          >
                            <td className="p-3">
                              {item.id || '-'}
                            </td>

                            <td className="p-3">
                              {item.date || '-'}
                            </td>

                            <td className="p-3">
                              {item.description || '-'}
                            </td>

                            <td className="p-3">
                              {hasBreakdown ? formatINR(gross) : '-'}
                            </td>

                            <td className="p-3">
                              {hasBreakdown
                                ? formatINR(commission)
                                : '-'}
                            </td>

                            <td className="p-3">
                              {hasBreakdown ? formatINR(tds) : '-'}
                            </td>

                            <td
                              className={`p-3 ${
                                displayedAmount < 0
                                  ? 'text-red-600 font-semibold'
                                  : ''
                              }`}
                            >
                              {formatINR(displayedAmount)}
                            </td>

                            <td className="p-3">
                              <span
                                className={`font-medium ${
                                  isFailed
                                    ? 'text-red-600'
                                    : 'text-slate-700'
                                }`}
                              >
                                {item.status || '-'}
                              </span>

                              {item.reason && (
                                <p className="text-red-600 text-xs mt-1">
                                  Reason: {item.reason}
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
