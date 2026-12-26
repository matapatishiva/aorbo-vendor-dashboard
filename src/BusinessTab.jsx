/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react'
import { fakeApi } from './fakeApi'
import {
  maskPAN,
  maskAadhaar,
  maskBankAccount,
} from './securityUtils'

function BusinessTab({ vendor }) {
  const [business, setBusiness] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let isCurrent = true

    setLoading(true)
    setError('')
    setBusiness(null)

    fakeApi(vendor)
      .then((data) => {
        if (!isCurrent) return

        setBusiness(data?.business || {})
        setLoading(false)
      })
      .catch((err) => {
        if (!isCurrent) return

        setError(
          err.message || 'Unable to load business details.'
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
        Loading business details...
      </p>
    )
  }

  if (error) {
    return (
      <div className="p-5 bg-red-50 rounded-lg">
        <p className="text-red-600 mb-3" role="alert">
          {error}
        </p>

        <button
          type="button"
          onClick={() => setRetryCount((count) => count + 1)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          Try Again
        </button>
      </div>
    )
  }

  const details = [
    { label: 'Business Name', value: business.name || vendor.name || 'Not provided' },
    { label: 'Business Type', value: business.type || 'Not provided' },
    { label: 'Owner Name', value: business.owner || 'Not provided' },
    { label: 'Email Address', value: vendor.email || 'Not provided' },
    { label: 'Phone Number', value: vendor.phone || 'Not provided' },
    { label: 'Business Address', value: business.address || 'Not provided' },
    { label: 'City', value: business.city || 'Not provided' },
    { label: 'State', value: business.state || 'Not provided' },
    { label: 'GST Number', value: business.gst || 'Not provided' },
    { label: 'PAN Number', value: maskPAN(business.pan) || 'Not provided' },
    { label: 'Aadhaar Number', value: maskAadhaar(business.aadhaar) || 'Not provided' },
    { label: 'Bank Account', value: maskBankAccount(business.bankAccount) || 'Not provided' },
  ]

  return (
    <div className="bg-white rounded-xl border p-5">
      <h2 className="text-lg font-bold text-slate-800 mb-5">
        Business Information
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {details.map((item) => (
          <div key={item.label} className="border-b pb-3">
            <p className="text-sm text-slate-500">
              {item.label}
            </p>

            <p className="font-medium text-slate-800 mt-1 break-words">
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default BusinessTab
