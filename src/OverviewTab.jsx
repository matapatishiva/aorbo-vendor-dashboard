
import { useEffect, useState } from 'react'
import { fakeApi } from './fakeApi'

function OverviewTab({ vendor }) {
  const [details, setDetails] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let isCurrent = true

    Promise.resolve().then(() => {
      if (!isCurrent) return

      setLoading(true)
      setError('')
      setDetails(null)

      fakeApi(vendor)
        .then((data) => {
          if (isCurrent) {
            setDetails(data)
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
    return (
      <p className="p-5 text-blue-600">
        Loading vendor details...
      </p>
    )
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
      <h2 className="text-xl font-bold mb-4">
        Vendor Overview
      </h2>

      <p><strong>Name:</strong> {details?.name}</p>
      <p className="mt-2"><strong>Email:</strong> {details?.email}</p>
      <p className="mt-2"><strong>Phone:</strong> {details?.phone}</p>
      <p className="mt-2"><strong>Status:</strong> {details?.status}</p>
      <p className="mt-2"><strong>Joined Date:</strong> {details?.joinedDate}</p>
    </div>
  )
}

export default OverviewTab
