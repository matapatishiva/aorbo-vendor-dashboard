
import { useState, useEffect } from 'react'

import {
  Users,
  UserCheck,
  Clock,
  Ban,
  AlertCircle,
} from 'lucide-react'

import Sidebar from './Sidebar'
import Header from './Header'
import StatCard from './StatCard'
import VendorTable from './VendorTable'
import VendorProfile from './VendorProfile'
import vendors from './vendors'

function Dashboard() {
  const params = new URLSearchParams(window.location.search)

  const initialId = params.get('id')
  const initialVendor = vendors.find(
    (vendor) => String(vendor.id) === String(initialId)
  )

  const [search, setSearch] = useState(params.get('search') || '')
  const [debouncedSearch, setDebouncedSearch] = useState(params.get('search') || '')
  const [statusFilter, setStatusFilter] = useState(params.get('status') || 'All')
  const [sortBy, setSortBy] = useState(params.get('sort') || 'name')
  const [currentPage, setCurrentPage] = useState(
    Math.max(1, Number(params.get('page')) || 1)
  )
  const [showTestAccounts, setShowTestAccounts] = useState(
    params.get('test') === '1'
  )
  const [selectedVendor, setSelectedVendor] = useState(initialVendor || null)

  const vendorsPerPage = 20

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
    }, 400)

    return () => clearTimeout(timer)
  }, [search])

  // Keep filters and selected vendor in URL
  useEffect(() => {
    const params = new URLSearchParams()

    if (debouncedSearch) params.set('search', debouncedSearch)
    if (statusFilter !== 'All') params.set('status', statusFilter)
    if (sortBy !== 'name') params.set('sort', sortBy)
    if (currentPage > 1) params.set('page', currentPage)
    if (showTestAccounts) params.set('test', '1')
    if (selectedVendor) params.set('id', selectedVendor.id)

    const queryString = params.toString()

    window.history.replaceState(
      {},
      '',
      queryString
        ? `${window.location.pathname}?${queryString}`
        : window.location.pathname
    )
  }, [
    debouncedSearch,
    statusFilter,
    sortBy,
    currentPage,
    showTestAccounts,
    selectedVendor,
  ])

  // Support browser back and forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search)
      const id = params.get('id')

      const vendor = vendors.find(
        (item) => String(item.id) === String(id)
      )

      setSelectedVendor(vendor || null)
    }

    window.addEventListener('popstate', handlePopState)

    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  // Open vendor profile
  const openVendor = (vendor) => {
    setSelectedVendor(vendor)

    const params = new URLSearchParams(window.location.search)
    params.set('id', vendor.id)

    window.history.pushState(
      {},
      '',
      `${window.location.pathname}?${params.toString()}`
    )
  }

  // Back to dashboard
  const backToDashboard = () => {
    setSelectedVendor(null)

    const params = new URLSearchParams(window.location.search)
    params.delete('id')

    const queryString = params.toString()

    window.history.replaceState(
      {},
      '',
      queryString
        ? `${window.location.pathname}?${queryString}`
        : window.location.pathname
    )
  }

  // Search and filter vendors
  const filteredVendors = vendors.filter((vendor) => {
    const query = debouncedSearch.trim().toLowerCase()

    const matchesSearch =
      !query ||
      [
        vendor.name,
        vendor.phone,
        vendor.email,
        vendor.vin,
        vendor.id,
      ].some((value) =>
        String(value ?? '').toLowerCase().includes(query)
      )

    const matchesStatus =
      statusFilter === 'All' || vendor.status === statusFilter

    const matchesTest =
      showTestAccounts || !vendor.isTest

    return matchesSearch && matchesStatus && matchesTest
  })

  // Sorting
  const sortedVendors = [...filteredVendors].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.joinedDate || 0) - new Date(a.joinedDate || 0)

      case 'oldest':
        return new Date(a.joinedDate || 0) - new Date(b.joinedDate || 0)

      case 'most_bookings':
        return Number(b.bookingCount ?? b.bookings?.length ?? 0) -
          Number(a.bookingCount ?? a.bookings?.length ?? 0)

      case 'most_sales':
        return Number(b.totalSales ?? b.money?.totalEarnings ?? 0) -
          Number(a.totalSales ?? a.money?.totalEarnings ?? 0)

      case 'name':
      default:
        return String(a.name || '').localeCompare(String(b.name || ''))
    }
  })

  // Pagination
  const totalPages = Math.ceil(sortedVendors.length / vendorsPerPage)
  const safePage = Math.min(currentPage, Math.max(totalPages, 1))
  const startIndex = (safePage - 1) * vendorsPerPage

  const currentVendors = sortedVendors.slice(
    startIndex,
    startIndex + vendorsPerPage
  )

  // CSV export
  const exportCSV = () => {
    const headers = [
      'ID',
      'Vendor Name',
      'VIN',
      'City',
      'Phone',
      'Email',
      'Status',
      'Joined Date',
    ]

    const rows = sortedVendors.slice(0, 5000).map((vendor) => [
      vendor.id,
      vendor.name,
      vendor.vin,
      vendor.city,
      vendor.phone,
      vendor.email,
      vendor.status,
      vendor.joinedDate,
    ])

    const csvContent = [headers, ...rows]
      .map((row) =>
        row.map((value) =>
          `"${String(value ?? '').replace(/"/g, '""')}"`
        ).join(',')
      )
      .join('\n')

    const blob = new Blob([csvContent], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'vendors.csv'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  // Dashboard statistics
  const allCount = vendors.length

  const activeCount = vendors.filter(
    (vendor) => vendor.status === 'Active'
  ).length

  const waitingCount = vendors.filter(
    (vendor) => vendor.status === 'Waiting'
  ).length

  const suspendedBannedCount = vendors.filter(
    (vendor) => ['Suspended', 'Banned'].includes(vendor.status)
  ).length

  const payoutProblemsCount = vendors.filter(
    (vendor) => vendor.payoutProblem === true
  ).length

  const stats = [
    {
      title: 'All Vendors',
      value: allCount,
      icon: Users,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Active',
      value: activeCount,
      icon: UserCheck,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Waiting',
      value: waitingCount,
      icon: Clock,
      color: 'bg-yellow-100 text-yellow-600',
    },
    {
      title: 'Suspended / Banned',
      value: suspendedBannedCount,
      icon: Ban,
      color: 'bg-red-100 text-red-600',
    },
    {
      title: 'Payout Problems',
      value: payoutProblemsCount,
      icon: AlertCircle,
      color: 'bg-orange-100 text-orange-600',
    },
  ]

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <main className="flex-1 min-w-0">
        <Header />

        <div className="p-6 space-y-6">
          {selectedVendor ? (
            <div>
              <button
                onClick={backToDashboard}
                className="mb-4 bg-slate-200 px-4 py-2 rounded-lg hover:bg-slate-300"
              >
                ← Back to Dashboard
              </button>

              <VendorProfile
                key={selectedVendor.id}
                vendor={selectedVendor}
              />
            </div>
          ) : initialId && !initialVendor ? (
            <div className="rounded-xl border bg-white p-6">
              <h2 className="text-xl font-semibold text-red-600">
                Vendor not found
              </h2>
              <p className="mt-2 text-gray-600">
                No vendor exists with ID {initialId}.
              </p>
              <button
                onClick={backToDashboard}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white"
              >
                Back to Dashboard
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
                {stats.map((stat) => (
                  <StatCard key={stat.title} {...stat} />
                ))}
              </div>

              <div className="bg-white p-4 rounded-xl border flex flex-col md:flex-row gap-4">
                <input
                  type="text"
                  placeholder="Search by name, VIN, phone, email or ID..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="flex-1 border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />

                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="border rounded-lg px-4 py-3 bg-white"
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Waiting">Waiting</option>
                  <option value="Suspended">Suspended</option>
                  <option value="Banned">Banned</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="border rounded-lg px-4 py-3 bg-white"
                >
                  <option value="name">Name A-Z</option>
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="most_bookings">Most Bookings</option>
                  <option value="most_sales">Most Sales</option>
                </select>

                <label className="flex items-center gap-2 text-sm whitespace-nowrap cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showTestAccounts}
                    onChange={(e) => {
                      setShowTestAccounts(e.target.checked)
                      setCurrentPage(1)
                    }}
                    className="w-4 h-4"
                  />
                  Show Test Accounts
                </label>

                <button
                  onClick={exportCSV}
                  className="bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 whitespace-nowrap"
                >
                  Export CSV
                </button>
              </div>

              <VendorTable
                vendors={currentVendors}
                onView={openVendor}
              />

              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-4 rounded-lg border">
                <p className="text-sm text-gray-600">
                  Showing {sortedVendors.length === 0 ? 0 : startIndex + 1} to{' '}
                  {Math.min(startIndex + vendorsPerPage, sortedVendors.length)} of{' '}
                  {sortedVendors.length} vendors
                </p>

                <div className="flex gap-2 items-center">
                  <button
                    onClick={() => setCurrentPage((page) => Math.max(page - 1, 1))}
                    disabled={safePage === 1}
                    className="px-4 py-2 border rounded-lg disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <span className="px-3 py-2 text-sm">
                    Page {safePage} of {Math.max(totalPages, 1)}
                  </span>

                  <button
                    onClick={() =>
                      setCurrentPage((page) => Math.min(page + 1, totalPages))
                    }
                    disabled={safePage >= totalPages || totalPages === 0}
                    className="px-4 py-2 border rounded-lg disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}

export default Dashboard
