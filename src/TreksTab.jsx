
import { useEffect, useState } from 'react'
import { fakeApi } from './fakeApi'

function TreksTab({ vendor }) {
  const [treks, setTreks] = useState([])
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
            setTreks(data.treks || [])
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
    return <p className="p-5 text-blue-600">Loading trek details...</p>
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
      <h2 className="text-xl font-bold mb-5">Trek Details</h2>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50">
            <tr>
              <th className="p-3">Trek Name</th>
              <th className="p-3">Location</th>
              <th className="p-3">Price</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {treks.map((trek) => (
              <tr key={trek.id} className="border-t">
                <td className="p-3">{trek.name}</td>
                <td className="p-3">{trek.location}</td>
                <td className="p-3">
                  ₹{Number(trek.price || 0).toLocaleString('en-IN')}
                </td>
                <td className="p-3">{trek.status}</td>
              </tr>
            ))}

            {treks.length === 0 && (
              <tr>
                <td colSpan="4" className="p-5 text-center text-gray-500">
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
