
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

  const initialSearch = params.get('search') || ''
  const initialStatus = params.get('status') || 'All'
  const initialSort = params.get('sort') || 'name'
  const initialPage = Math.max(1, Number(params.get('page')) || 1)
  const initialTest = params.get('test') === '1'

  const [search, setSearch] = useState(initialSearch)
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch)
  const [statusFilter, setStatusFilter] = useState(initialStatus)
  const [sortBy, setSortBy] = useState(initialSort)
  const [currentPage, setCurrentPage] = useState(initialPage)
  const [showTestAccounts, setShowTestAccounts] = useState(initialTest)

  const [selectedVendor, setSelectedVendor] = useState(null)

  const vendorsPerPage = 20

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
    }, 300)

    return () => clearTimeout(timer)
  }, [search])

  // Reset page when filters change
  useEffect(() => {
    Promise.resolve().then(() => {
      setCurrentPage(1)
    })
  }, [debouncedSearch, statusFilter, sortBy, showTestAccounts])

  // Save filters and pagination in URL
  useEffect(() => {
    const params = new URLSearchParams()

    if (debouncedSearch) {
      params.set('search', debouncedSearch)
    }

    if (statusFilter !== 'All') {
      params.set('status', statusFilter)
    }

    if (sortBy !== 'name') {
      params.set('sort', sortBy)
    }

    if (currentPage > 1) {
      params.set('page', currentPage)
    }

    if (showTestAccounts) {
      params.set('test', '1')
    }

    const queryString = params.toString()

    const newUrl = queryString
      ? `${window.location.pathname}?${queryString}`
      : window.location.pathname

    window.history.replaceState({}, '', newUrl)
  }, [debouncedSearch, statusFilter, sortBy, currentPage, showTestAccounts])

  // Search, status and test account filtering
  const filteredVendors = vendors.filter((vendor) => {
    const query = debouncedSearch.toLowerCase()

    const matchesSearch =
      vendor.name?.toLowerCase().includes(query) ||
      vendor.phone?.toLowerCase().includes(query) ||
      vendor.email?.toLowerCase().includes(query) ||
      vendor.vin?.toLowerCase().includes(query)

    const matchesStatus =
      statusFilter === 'All' ||
      vendor.status === statusFilter

    const matchesTest =
      showTestAccounts || !vendor.isTest

    return matchesSearch && matchesStatus && matchesTest
  })

  // Sorting
  const sortedVendors = [...filteredVendors].sort((a, b) => {
    if (sortBy === 'name') {
      return (a.name || '').localeCompare(b.name || '')
    }

    if (sortBy === 'date') {
      return new Date(b.joinedDate) - new Date(a.joinedDate)
    }

    return 0
  })

  // Pagination
  const totalPages = Math.ceil(
    sortedVendors.length / vendorsPerPage
  )

  const startIndex = (currentPage - 1) * vendorsPerPage

  const currentVendors = sortedVendors.slice(
    startIndex,
    startIndex + vendorsPerPage
  )

  // Export vendors to CSV
  const exportCSV = () => {
    const exportVendors = sortedVendors.slice(0, 5000)

    const headers = [
      'ID',
      'Vendor Name',
      'Phone',
      'Email',
      'Status',
      'Joined Date',
    ]

    const rows = exportVendors.map((vendor) => [
      vendor.id,
      vendor.name,
      vendor.phone,
      vendor.email || '',
      vendor.status,
      vendor.joinedDate,
    ])

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`)
          .join(',')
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
    (vendor) =>
      vendor.status === 'Suspended' ||
      vendor.status === 'Banned'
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
                onClick={() => setSelectedVendor(null)}
                className="mb-4 bg-slate-200 px-4 py-2 rounded-lg hover:bg-slate-300"
              >
                ← Back to Dashboard
              </button>

              <VendorProfile vendor={selectedVendor} />
            </div>
          ) : (
            <>
              {/* Dashboard Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
                {stats.map((stat) => (
                  <StatCard key={stat.title} {...stat} />
                ))}
              </div>

              {/* Search, Filters and Export */}
              <div className="bg-white p-4 rounded-xl border flex flex-col md:flex-row gap-4">
                <input
                  type="text"
                  placeholder="Search by name, VIN, phone or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="flex-1 border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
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
                  onChange={(e) => setSortBy(e.target.value)}
                  className="border rounded-lg px-4 py-3 bg-white"
                >
                  <option value="name">Sort by Name</option>
                  <option value="date">Sort by Joining Date</option>
                </select>

                <label className="flex items-center gap-2 text-sm whitespace-nowrap cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showTestAccounts}
                    onChange={(e) => setShowTestAccounts(e.target.checked)}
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

              {/* Vendor Table */}
              <VendorTable
                vendors={currentVendors}
                onView={setSelectedVendor}
              />

              {/* Pagination */}
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-4 rounded-lg border">
                <p className="text-sm text-gray-600">
                  Showing {sortedVendors.length === 0 ? 0 : startIndex + 1} to{' '}
                  {Math.min(startIndex + vendorsPerPage, sortedVendors.length)} of{' '}
                  {sortedVendors.length} vendors
                </p>

                <div className="flex gap-2 items-center">
                  <button
                    onClick={() =>
                      setCurrentPage((page) => Math.max(page - 1, 1))
                    }
                    disabled={currentPage === 1}
                    className="px-4 py-2 border rounded-lg disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <span className="px-3 py-2 text-sm">
                    Page {currentPage} of {Math.max(totalPages, 1)}
                  </span>

                  <button
                    onClick={() =>
                      setCurrentPage((page) =>
                        Math.min(page + 1, totalPages)
                      )
                    }
                    disabled={currentPage >= totalPages || totalPages === 0}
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
