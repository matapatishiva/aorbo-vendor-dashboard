/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useMemo, useState } from 'react'
import { fakeApi } from './fakeApi'

function formatAmount(value) {
  if (value === null || value === undefined || value === '') {
    return 'Not available'
  }

  const amount = Number(String(value).replace(/[₹,\s]/g, ''))

  if (!Number.isFinite(amount)) return 'Not available'

  return `₹${amount.toLocaleString('en-IN')}`
}

function BookingsTab({ vendor }) {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const [filter, setFilter] = useState('All')
  const [page, setPage] = useState(1)

  useEffect(() => {
    let isCurrent = true

    setLoading(true)
    setError('')
    setBookings([])
    setPage(1)
    setFilter('All')

    fakeApi(vendor)
      .then((data) => {
        if (!isCurrent) return

        setBookings(
          Array.isArray(data?.bookings) ? data.bookings : []
        )
        setLoading(false)
      })
      .catch((err) => {
        if (!isCurrent) return

        setError(err.message || 'Unable to load bookings.')
        setLoading(false)
      })

    return () => {
      isCurrent = false
    }
  }, [vendor, retryCount])

  const filteredBookings = useMemo(() => {
    if (filter === 'All') return bookings

    return bookings.filter((booking) => {
      const status = String(booking.status || '').toLowerCase()

      if (filter === 'Upcoming' || filter === 'Past') {
        return status === filter.toLowerCase()
      }

      return status === 'cancelled'
    })
  }, [bookings, filter])

  const bookingsPerPage = 10
  const totalPages = Math.max(
    1,
    Math.ceil(filteredBookings.length / bookingsPerPage)
  )

  const currentPage = Math.min(page, totalPages)

  const currentBookings = filteredBookings.slice(
    (currentPage - 1) * bookingsPerPage,
    currentPage * bookingsPerPage
  )

  if (loading) {
    return (
      <p className="p-5 text-blue-600" role="status">
        Loading bookings...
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

  return (
    <div className="bg-white rounded-xl border p-5">
      <h2 className="text-xl font-bold mb-5">
        Booking Details
      </h2>

      <div className="flex flex-wrap gap-2 mb-5" aria-label="Booking filters">
        {['All', 'Upcoming', 'Past', 'Cancelled'].map((item) => (
          <button
            type="button"
            key={item}
            aria-pressed={filter === item}
            onClick={() => {
              setFilter(item)
              setPage(1)
            }}
            className={`px-4 py-2 rounded-lg ${
              filter === item
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50">
            <tr>
              <th scope="col" className="p-3">Booking ID</th>
              <th scope="col" className="p-3">Customer</th>
              <th scope="col" className="p-3">Trek</th>
              <th scope="col" className="p-3">Amount</th>
              <th scope="col" className="p-3">Status</th>
            </tr>
          </thead>

          <tbody>
            {currentBookings.map((booking, index) => (
              <tr
                key={booking.id || `${booking.customer}-${index}`}
                className="border-t"
              >
                <td className="p-3">{booking.id || 'Not available'}</td>
                <td className="p-3">{booking.customer || 'Not available'}</td>
                <td className="p-3">{booking.trek || 'Not available'}</td>
                <td className="p-3">{formatAmount(booking.amount)}</td>
                <td className="p-3">{booking.status || 'Not available'}</td>
              </tr>
            ))}

            {currentBookings.length === 0 && (
              <tr>
                <td colSpan={5} className="p-5 text-center text-gray-500">
                  No bookings available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap justify-between items-center gap-3 mt-5">
        <p className="text-sm text-gray-500" aria-live="polite">
          Page {currentPage} of {totalPages} · {filteredBookings.length} bookings
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setPage((current) => current - 1)}
            className="px-3 py-2 border rounded disabled:opacity-40"
          >
            Previous
          </button>

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((current) => current + 1)}
            className="px-3 py-2 border rounded disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}

export default BookingsTab
