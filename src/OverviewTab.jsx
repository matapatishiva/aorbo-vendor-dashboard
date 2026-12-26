/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react'
import { fakeApi } from './fakeApi'

function OverviewTab({ vendor }) {
  const [details, setDetails] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let isCurrent = true

    setLoading(true)
    setError('')
    setDetails(null)

    fakeApi(vendor)
      .then((data) => {
        if (!isCurrent) return

        setDetails(data || {})
        setLoading(false)
      })
      .catch((err) => {
        if (!isCurrent) return

        setError(err.message || 'Unable to load vendor details.')
        setLoading(false)
      })

    return () => {
      isCurrent = false
    }
  }, [vendor, retryCount])

  if (loading) {
    return (
      <p className="p-5 text-blue-600" role="status">
        Loading vendor details...
      </p>
    )
  }

  if (error) {
    return (
      <div className="p-5 bg-red-50 text-red-700 rounded-lg">
        <p role="alert">{error}</p>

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

  const overview = details?.overview || {}
  const money = details?.money || {}
  const bookings = Array.isArray(details?.bookings)
    ? details.bookings
    : []
  const treks = Array.isArray(details?.treks)
    ? details.treks
    : []

  const stats = [
    {
      label: 'Upcoming Departures',
      value: overview.upcomingDepartures ?? 0,
    },
    {
      label: 'Total Bookings',
      value: overview.totalBookings ?? bookings.length,
    },
    {
      label: 'Total Sales',
      value: money.totalEarnings ?? details?.totalSales ?? '₹0',
    },
    {
      label: 'Cancellation Rate',
      value: overview.cancellationRate ?? 'Not available',
    },
    {
      label: 'Average Rating',
      value: overview.rating ?? 'Not available',
    },
    {
      label: 'Open Tickets',
      value: overview.openTickets ?? 0,
    },
    {
      label: 'Last Active',
      value: overview.lastActive ?? 'Not available',
    },
    {
      label: 'Total Treks',
      value: treks.length || details?.trekCount || 0,
    },
  ]

  return (
    <div className="bg-white rounded-xl border p-5">
      <h2 className="text-xl font-bold mb-4">
        Vendor Overview
      </h2>

      <div className="mb-5 space-y-2">
        <p><strong>Name:</strong> {details?.name || 'Not provided'}</p>
        <p><strong>Email:</strong> {details?.email || 'Not provided'}</p>
        <p><strong>Phone:</strong> {details?.phone || 'Not provided'}</p>
        <p><strong>Status:</strong> {details?.status || 'Not available'}</p>
        <p><strong>Joined Date:</strong> {details?.joinedDate || 'Not available'}</p>
      </div>

      <h3 className="font-semibold text-lg mb-3">
        Performance Summary
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((item) => (
          <div
            key={item.label}
            className="bg-slate-50 border rounded-lg p-4"
          >
            <p className="text-sm text-slate-500">
              {item.label}
            </p>

            <p className="text-lg font-semibold mt-2 break-words">
              {String(item.value)}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default OverviewTab
