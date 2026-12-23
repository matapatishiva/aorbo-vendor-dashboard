
import { useEffect, useState } from 'react'
import { fakeApi } from './fakeApi'

function HistoryTab({ vendor }) {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let isCurrent = true

    Promise.resolve().then(() => {
      if (!isCurrent) return

      setLoading(true)
      setError('')
      setHistory([])

      fakeApi(vendor)
        .then((data) => {
          if (isCurrent) {
            setHistory(data.history || [])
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
    return <p className="p-5 text-blue-600">Loading history...</p>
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
      <h2 className="text-xl font-bold mb-5">Vendor Activity History</h2>

      {history.length === 0 ? (
        <p className="text-gray-500">No history available.</p>
      ) : (
        <div className="space-y-4">
          {history.map((item, index) => (
            <div key={item.id || index} className="border-l-4 border-blue-500 pl-4">
              <p className="font-semibold">{item.action}</p>
              <p className="text-sm text-gray-500">{item.date}</p>
              <p className="text-sm">{item.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default HistoryTab
