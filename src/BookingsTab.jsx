
import { useEffect, useState } from 'react'
import { fakeApi } from './fakeApi'

function BookingsTab({ vendor }) {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let isCurrent = true

    Promise.resolve().then(() => {
      if (!isCurrent) return

      setLoading(true)
      setError('')

      fakeApi(vendor)
        .then((data) => {
          if (isCurrent) {
            setBookings(data.bookings || [])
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

  if (loading) {
    return <p className="p-5 text-blue-600">Loading bookings...</p>
  }

  if (error) {
    return (
      <div className="p-5 bg-red-50 text-red-700 rounded-lg">
        <p>{error}</p>
        <button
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
      <h2 className="text-xl font-bold mb-5">Booking Details</h2>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50">
            <tr>
              <th className="p-3">Booking ID</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Trek</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking, index) => (
              <tr key={booking.id || index} className="border-t">
                <td className="p-3">{booking.id}</td>
                <td className="p-3">{booking.customer}</td>
                <td className="p-3">{booking.trek}</td>
                <td className="p-3">
                  ₹{Number(booking.amount || 0).toLocaleString('en-IN')}
                </td>
                <td className="p-3">{booking.status}</td>
              </tr>
            ))}

            {bookings.length === 0 && (
              <tr>
                <td colSpan="5" className="p-5 text-center text-gray-500">
                  No bookings available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default BookingsTab
