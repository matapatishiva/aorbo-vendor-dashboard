/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react'
import { fakeApi } from './fakeApi'

function formatPrice(price) {
  if (price === null || price === undefined || price === '') {
    return 'Not available'
  }

  const amount = Number(String(price).replace(/[₹,\s]/g, ''))

  if (!Number.isFinite(amount)) return 'Not available'

  return `₹${amount.toLocaleString('en-IN')}`
}

function TreksTab({ vendor }) {
  const [treks, setTreks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let isCurrent = true

    setLoading(true)
    setError('')
    setTreks([])

    fakeApi(vendor)
      .then((data) => {
        if (!isCurrent) return

        setTreks(
          Array.isArray(data?.treks) ? data.treks : []
        )
        setLoading(false)
      })
      .catch((err) => {
        if (!isCurrent) return

        setError(err.message || 'Unable to load trek details.')
        setLoading(false)
      })

    return () => {
      isCurrent = false
    }
  }, [vendor, retryCount])

  if (loading) {
    return (
      <p className="p-5 text-blue-600" role="status">
        Loading trek details...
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
        Trek Details
      </h2>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50">
            <tr>
              <th className="p-3">Trek Name</th>
              <th className="p-3">Location</th>
              <th className="p-3">Price</th>
              <th className="p-3">Approval Status</th>
              <th className="p-3">Departures</th>
            </tr>
          </thead>

          <tbody>
            {treks.map((trek, index) => (
              <tr key={trek.id || `${trek.name}-${index}`} className="border-t">
                <td className="p-3">
                  {trek.name || 'Not provided'}
                </td>

                <td className="p-3">
                  {trek.location || 'Not provided'}
                </td>

                <td className="p-3">
                  {formatPrice(trek.price)}
                </td>

                <td className="p-3">
                  {trek.approvalStatus || trek.status || 'Not available'}
                </td>

                <td className="p-3">
                  {trek.departureCount ?? trek.departures?.length ?? 0}
                </td>
              </tr>
            ))}

            {treks.length === 0 && (
              <tr>
                <td colSpan={5} className="p-5 text-center text-gray-500">
                  No treks available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default TreksTab
