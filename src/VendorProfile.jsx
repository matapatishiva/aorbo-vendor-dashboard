
import { useRole } from './useRole'
import { useState, lazy, Suspense } from 'react'
import { updateVendorStatus } from './fakeApi'

const OverviewTab = lazy(() => import('./OverviewTab'))
const BusinessTab = lazy(() => import('./BusinessTab'))
const TreksTab = lazy(() => import('./TreksTab'))
const BookingsTab = lazy(() => import('./BookingsTab'))
const MoneyTab = lazy(() => import('./MoneyTab'))
const HistoryTab = lazy(() => import('./HistoryTab'))

function VendorProfile({ vendor }) {
  const { role } = useRole()

  const [activeTab, setActiveTab] = useState('Overview')
  const [status, setStatus] = useState(vendor?.status || 'Active')
  const [action, setAction] = useState('')
  const [reason, setReason] = useState('')
  const [endDate, setEndDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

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

  const allowedTabs = roleTabs[role] || ['Overview']
  const isAdmin = role === 'Admin'

  const currentTab = allowedTabs.includes(activeTab)
    ? activeTab
    : 'Overview'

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
    if (!isAdmin) return

    setAction(type)
    setReason('')
    setEndDate('')
    setError('')
    setSuccess('')
  }

  const handleStatusUpdate = async () => {
    if (!isAdmin || loading) return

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

    setLoading(true)

    try {
      const updatedVendor = await updateVendorStatus(
        vendor.id,
        {
          status: action,
          reason,
          endDate,
        },
        role
      )

      setStatus(updatedVendor.status)
      setAction('')
      setSuccess(
        `Vendor successfully ${
          action === 'Active' ? 'reactivated' : action.toLowerCase()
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
      </p>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <span className="font-medium">Status:</span>

        <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold">
          {status}
        </span>

        {isAdmin && (
          <div className="flex flex-wrap gap-2">
            {status !== 'Suspended' && status !== 'Banned' && (
              <button
                onClick={() => openAction('Suspended')}
                className="rounded-lg bg-yellow-100 px-3 py-2 text-yellow-800"
              >
                Suspend
              </button>
            )}

            {status !== 'Banned' && (
              <button
                onClick={() => openAction('Banned')}
                className="rounded-lg bg-red-100 px-3 py-2 text-red-700"
              >
                Ban
              </button>
            )}

            {status !== 'Active' && (
              <button
                onClick={() => openAction('Active')}
                className="rounded-lg bg-green-100 px-3 py-2 text-green-700"
              >
                Reactivate
              </button>
            )}
          </div>
        )}
      </div>

      {success && (
        <p className="mb-4 rounded-lg bg-green-50 p-3 text-green-700">
          {success}
        </p>
      )}

      {isAdmin && action && (
        <div className="mb-6 rounded-xl border bg-slate-50 p-5">
          <h2 className="mb-4 text-lg font-semibold">
            {action === 'Active'
              ? 'Reactivate Vendor'
              : action === 'Suspended'
                ? 'Suspend Vendor'
                : 'Ban Vendor'}
          </h2>

          {action !== 'Active' && (
            <>
              <label className="mb-2 block text-sm font-medium">
                Reason
              </label>

              <textarea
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
              <label className="mb-2 block text-sm font-medium">
                Suspension End Date
              </label>

              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={new Date().toLocaleDateString('en-CA')}
                className="mb-4 w-full rounded-lg border p-3"
                disabled={loading}
              />
            </>
          )}

          {error && (
            <p className="mb-3 text-sm text-red-600">{error}</p>
          )}

          <div className="flex gap-3">
            <button
              onClick={handleStatusUpdate}
              disabled={loading}
              className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
            >
              {loading ? 'Updating...' : 'Confirm'}
            </button>

            <button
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

      <div className="mb-6 flex flex-wrap gap-2 border-b">
        {allowedTabs.map((tab) => (
          <button
            key={tab}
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

      <div className="min-h-40">
        <Suspense
          fallback={
            <p className="p-5 text-blue-600">Loading tab...</p>
          }
        >
          {renderTabContent()}
        </Suspense>
      </div>
    </div>
  )
}

export default VendorProfile
