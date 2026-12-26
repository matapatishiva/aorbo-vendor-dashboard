/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react'
import { fakeApi } from './fakeApi'

const SENSITIVE_FIELDS =
  /pan|aadhaar|aadhar|account.?number|bank.?account|ifsc|password|secret|token/i

function maskSensitiveValue(key, value) {
  if (!SENSITIVE_FIELDS.test(key)) {
    return value
  }

  if (value === null || value === undefined || value === '') {
    return 'Not available'
  }

  const text = String(value)

  if (text.includes('*')) {
    return text
  }

  if (text.length <= 4) {
    return '****'
  }

  return `${'*'.repeat(Math.max(4, text.length - 4))}${text.slice(-4)}`
}

function formatChanges(value) {
  if (value === null || value === undefined) {
    return 'Not available'
  }

  if (typeof value === 'string') {
    try {
      value = JSON.parse(value)
    } catch {
      return value
    }
  }

  if (typeof value !== 'object') {
    return String(value)
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => formatChanges(item))
      .join('\n')
  }

  return Object.entries(value)
    .map(([key, item]) => {
      const readableKey = key
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, (letter) => letter.toUpperCase())

      let safeValue

      if (SENSITIVE_FIELDS.test(key)) {
        safeValue = maskSensitiveValue(key, item)
      } else if (item && typeof item === 'object') {
        safeValue = formatChanges(item)
      } else {
        safeValue = String(item ?? 'Not available')
      }

      return `${readableKey}: ${safeValue}`
    })
    .join('\n')
}

function HistoryTab({ vendor }) {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let isCurrent = true

    setLoading(true)
    setError('')
    setHistory([])

    fakeApi(vendor)
      .then((data) => {
        if (!isCurrent) return

        setHistory(
          Array.isArray(data?.history) ? data.history : []
        )
        setLoading(false)
      })
      .catch((err) => {
        if (!isCurrent) return

        setError(
          err.message || 'Unable to load activity history.'
        )
        setLoading(false)
      })

    return () => {
      isCurrent = false
    }
  }, [vendor, retryCount])

  if (loading) {
    return (
      <p className="p-5 text-blue-600" role="status">
        Loading history...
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
        Vendor Activity History
      </h2>

      {history.length === 0 ? (
        <p className="text-gray-500">
          No history available.
        </p>
      ) : (
        <div className="space-y-5">
          {history.map((item, index) => (
            <div
              key={item.id || `${item.date}-${index}`}
              className="border-l-4 border-blue-500 pl-4"
            >
              <p className="font-semibold">
                {item.action || 'Activity updated'}
              </p>

              <p className="text-sm text-gray-500">
                {item.date &&
                !Number.isNaN(new Date(item.date).getTime())
                  ? new Date(item.date).toLocaleString('en-IN', {
                      timeZone: 'Asia/Kolkata',
                    })
                  : 'Date not available'}
              </p>

              {item.changedBy && (
                <p className="text-sm text-gray-600 mt-1">
                  Changed by: {item.changedBy}
                </p>
              )}

              {item.description && (
                <p className="text-sm mt-2">
                  {item.description}
                </p>
              )}

              {item.reason && (
                <p className="text-sm mt-2">
                  Reason: {item.reason}
                </p>
              )}

              {item.before !== undefined && (
                <div className="mt-3">
                  <p className="text-sm font-semibold text-red-600">
                    Before
                  </p>

                  <pre className="text-sm whitespace-pre-wrap break-words bg-slate-50 p-3 rounded">
                    {formatChanges(item.before)}
                  </pre>
                </div>
              )}

              {item.after !== undefined && (
                <div className="mt-3">
                  <p className="text-sm font-semibold text-green-600">
                    After
                  </p>

                  <pre className="text-sm whitespace-pre-wrap break-words bg-slate-50 p-3 rounded">
                    {formatChanges(item.after)}
                  </pre>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default HistoryTab
