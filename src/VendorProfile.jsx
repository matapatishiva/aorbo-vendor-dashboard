
import { useRole } from './useRole'
import { useState, lazy, Suspense } from 'react'

const OverviewTab = lazy(() => import('./OverviewTab'))
const BusinessTab = lazy(() => import('./BusinessTab'))
const TreksTab = lazy(() => import('./TreksTab'))
const BookingsTab = lazy(() => import('./BookingsTab'))
const MoneyTab = lazy(() => import('./MoneyTab'))
const HistoryTab = lazy(() => import('./HistoryTab'))

function VendorProfile({ vendor }) {
  const { role } = useRole()
  const [activeTab, setActiveTab] = useState('Overview')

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
    Support: [
      'Overview',
      'Business',
      'Treks',
      'Bookings',
      'History',
    ],
    Finance: ['Overview', 'Money'],
  }

  const allowedTabs = roleTabs[role] || ['Overview']

  // Automatically display an allowed tab when the role changes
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

  return (
    <div className="bg-white rounded-xl border p-6">
      <h1 className="text-2xl font-bold mb-2">
        {vendor?.name || 'Vendor Profile'}
      </h1>

      <p className="text-gray-500 mb-6">
        Vendor ID: {vendor?.id || 'Not available'}
      </p>

      <div className="flex flex-wrap gap-2 border-b mb-6">
        {allowedTabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 font-medium ${
              currentTab === tab
                ? 'text-blue-600 border-b-2 border-blue-600'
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
            <p className="text-blue-600 p-5">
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
