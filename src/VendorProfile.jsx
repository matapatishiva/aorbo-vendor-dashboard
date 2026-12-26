
import { useRole } from './useRole'
import { useEffect, useState, useMemo, lazy, Suspense } from 'react'
import {
  updateVendorStatus,
  isSuspensionExpired,
} from './fakeApi'

const OverviewTab = lazy(() => import('./OverviewTab'))
const BusinessTab = lazy(() => import('./BusinessTab'))
const TreksTab = lazy(() => import('./TreksTab'))
const BookingsTab = lazy(() => import('./BookingsTab'))
const MoneyTab = lazy(() => import('./MoneyTab'))
const HistoryTab = lazy(() => import('./HistoryTab'))

const allTabs = [
  'Overview',
  'Business',
  'Treks',
  'Bookings',
  'Money',
  'History',
]

const roleTabs = {
  Admin: allTabs,
  Support: ['Overview', 'Business', 'Treks', 'Bookings', 'History'],
  Finance: ['Overview', 'Money'],
}

function getTabFromURL() {
  const params = new URLSearchParams(window.location.search)
  const tab = params.get('tab')

  return (
    allTabs.find(
      (item) => item.toLowerCase() === tab?.toLowerCase()
    ) || 'Overview'
  )
}

function getToday() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function VendorProfile({ vendor }) {
  const { role } = useRole()

  const [activeTab, setActiveTab] = useState(getTabFromURL)
  const [status, setStatus] = useState(vendor?.status || 'Active')
  const [suspensionDate, setSuspensionDate] = useState(
    vendor?.suspensionEndDate || ''
  )
  const [action, setAction] = useState('')
  const [reason, setReason] = useState('')
  const [endDate, setEndDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const allowedTabs = useMemo(
    () => roleTabs[role] || ['Overview'],
    [role]
  )

  const isAdmin = role === 'Admin'

  // Keep the selected tab in the URL.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)

    params.set('id', String(vendor.id))
    params.set('tab', activeTab.toLowerCase())

    window.history.replaceState(
      {},
      '',
      `${window.location.pathname}?${params.toString()}`
    )
  }, [activeTab, vendor.id])

  // Support browser Back and Forward navigation.
  useEffect(() => {
    const handlePopState = () => {
      const requestedTab = getTabFromURL()

      setActiveTab(
        allowedTabs.includes(requestedTab)
          ? requestedTab
          : 'Overview'
      )
    }

    window.addEventListener('popstate', handlePopState)

    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [allowedTabs])

  // Close the status dialog using Escape.
  useEffect(() => {
    if (!action) return

    const handleEscape = (event) => {
      if (event.key === 'Escape' && !loading) {
        setAction('')
        setError('')
      }
    }

    window.addEventListener('keydown', handleEscape)

    return () => {
      window.removeEventListener('keydown', handleEscape)
    }
  }, [action, loading])

  const currentTab = allowedTabs.includes(activeTab)
    ? activeTab
    : 'Overview'

  const suspensionExpired = isSuspensionExpired({
    ...vendor,
    status,
    suspensionEndDate: suspensionDate,
  })

  const renderTabContent = () => {
    switch (currentTab) {
      case 'Overview':
        return <OverviewTab vendor={vendor} />
      case 'Business':
        return <BusinessTab vendor={vendor} />
      case 'Treks':
        return <TreksTab vendor={vendor} />
      case 'Bookings':
        return <BookingsTab vendor={vendor} />
      case 'Money':
        return <MoneyTab vendor={vendor} />
      case 'History':
        return <HistoryTab vendor={vendor} />
      default:
        return null
    }
  }

  const openAction = (type) => {
    if (!isAdmin || loading) return

    setAction(type)
    setReason('')
    setEndDate('')
    setError('')
    setSuccess('')
  }

  const handleStatusUpdate = async () => {
    if (!isAdmin || loading || !action) return

    setError('')
    setSuccess('')

    if (
      (action === 'Suspended' || action === 'Banned') &&
      !reason.trim()
    ) {
      setError('Please enter a reason.')
      return
    }

    if (action === 'Suspended' && !endDate) {
      setError('Please select a suspension end date.')
      return
    }

    if (action === 'Suspended' && endDate < getToday()) {
      setError('Suspension end date cannot be in the past.')
      return
    }

    setLoading(true)

    try {
      const updatedVendor = await updateVendorStatus(
        vendor.id,
        {
          status: action,
          reason: reason.trim(),
          endDate,
        },
        role
      )

      setStatus(updatedVendor.status)
      setSuspensionDate(
        action === 'Suspended' ? endDate : ''
      )
      setAction('')

      setSuccess(
        `Vendor successfully ${
          action === 'Active'
            ? 'reactivated'
            : action.toLowerCase()
        }.`
      )
    } catch (err) {
      setError(err.message || 'Unable to update vendor status.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-xl border p-6">
      <h1 className="text-2xl font-bold mb-2">
        {vendor?.name || 'Vendor Profile'}
      </h1>

      <p className="text-gray-500 mb-4">
        Vendor ID: {vendor?.id || 'Not available'}
        {vendor?.vin && ` · VIN: ${vendor.vin}`}
      </p>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <span className="font-medium">Status:</span>

        <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold">
          {status}
        </span>

        {suspensionExpired && (
          <span
            role="status"
            className="rounded-full bg-orange-100 px-3 py-1 text-sm font-semibold text-orange-700"
          >
            Suspension Ended
          </span>
        )}

        {status === 'Suspended' && suspensionDate && (
          <span className="text-sm text-gray-500">
            Suspension end date: {suspensionDate}
          </span>
        )}

        {isAdmin && (
          <div className="flex flex-wrap gap-2">
            {status !== 'Suspended' && status !== 'Banned' && (
              <button
                type="button"
                onClick={() => openAction('Suspended')}
                disabled={loading}
                className="rounded-lg bg-yellow-100 px-3 py-2 text-yellow-800 disabled:opacity-50"
              >
                Suspend
              </button>
            )}

            {status !== 'Banned' && (
              <button
                type="button"
                onClick={() => openAction('Banned')}
                disabled={loading}
                className="rounded-lg bg-red-100 px-3 py-2 text-red-700 disabled:opacity-50"
              >
                Ban
              </button>
            )}

            {status !== 'Active' && (
              <button
                type="button"
                onClick={() => openAction('Active')}
                disabled={loading}
                className="rounded-lg bg-green-100 px-3 py-2 text-green-700 disabled:opacity-50"
              >
                Reactivate
              </button>
            )}
          </div>
        )}
      </div>

      {suspensionExpired && (
        <p className="mb-4 rounded-lg bg-orange-50 p-3 text-orange-800">
          This vendor's suspension period has ended. An Admin can reactivate the vendor.
        </p>
      )}

      {success && (
        <p
          role="status"
          className="mb-4 rounded-lg bg-green-50 p-3 text-green-700"
        >
          {success}
        </p>
      )}

      {isAdmin && action && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="status-dialog-title"
          className="mb-6 rounded-xl border bg-slate-50 p-5"
        >
          <h2
            id="status-dialog-title"
            className="mb-4 text-lg font-semibold"
          >
            {action === 'Active'
              ? 'Reactivate Vendor'
              : action === 'Suspended'
                ? 'Suspend Vendor'
                : 'Ban Vendor'}
          </h2>

          {action !== 'Active' && (
            <>
              <label
                htmlFor="status-reason"
                className="mb-2 block text-sm font-medium"
              >
                Reason
              </label>

              <textarea
                id="status-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Enter reason..."
                className="mb-4 w-full rounded-lg border p-3"
                rows={3}
                disabled={loading}
              />
            </>
          )}

          {action === 'Suspended' && (
            <>
              <label
                htmlFor="suspension-end-date"
                className="mb-2 block text-sm font-medium"
              >
                Suspension End Date
              </label>

              <input
                id="suspension-end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={getToday()}
                className="mb-4 w-full rounded-lg border p-3"
                disabled={loading}
              />
            </>
          )}

          {error && (
            <p role="alert" className="mb-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleStatusUpdate}
              disabled={loading}
              className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
            >
              {loading ? 'Updating...' : 'Confirm'}
            </button>

            <button
              type="button"
              onClick={() => {
                setAction('')
                setError('')
              }}
              disabled={loading}
              className="rounded-lg border px-4 py-2"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div
        role="tablist"
        aria-label="Vendor profile sections"
        className="mb-6 flex flex-wrap gap-2 border-b"
      >
        {allowedTabs.map((tab) => (
          <button
            type="button"
            role="tab"
            key={tab}
            aria-selected={currentTab === tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 font-medium ${
              currentTab === tab
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-500 hover:text-blue-600'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="min-h-40">
        <Suspense
          fallback={
            <p className="p-5 text-blue-600" role="status">
              Loading tab...
            </p>
          }
        >
          {renderTabContent()}
        </Suspense>
      </div>
    </div>
  )
}

export default VendorProfile
