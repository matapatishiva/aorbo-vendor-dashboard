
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

function readURL() {
  const params = new URLSearchParams(window.location.search)

  return {
    search: params.get('search') || '',
    status: params.get('status') || 'All',
    sort: params.get('sort') || 'name',
    page: Math.max(1, Number(params.get('page')) || 1),
    test: params.get('test') === '1',
    trek: params.get('has_treks') === 'true'
      ? 'Available'
      : params.get('has_treks') === 'false'
        ? 'Unavailable'
        : 'All',
    id: params.get('id'),
  }
}

function Dashboard() {
  const initial = readURL()

  const [search, setSearch] = useState(initial.search)
  const [debouncedSearch, setDebouncedSearch] = useState(initial.search)
  const [statusFilter, setStatusFilter] = useState(initial.status)
  const [summaryFilter, setSummaryFilter] = useState('All')
  const [trekFilter, setTrekFilter] = useState(initial.trek)
  const [sortBy, setSortBy] = useState(initial.sort)
  const [currentPage, setCurrentPage] = useState(initial.page)
  const [showTestAccounts, setShowTestAccounts] = useState(initial.test)

  const [selectedVendor, setSelectedVendor] = useState(
    vendors.find((vendor) => String(vendor.id) === initial.id) || null
  )

  const [invalidVendorId, setInvalidVendorId] = useState(
    initial.id && !vendors.some(
      (vendor) => String(vendor.id) === initial.id
    )
      ? initial.id
      : null
  )

  const vendorsPerPage = 20

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
    }, 400)

    return () => clearTimeout(timer)
  }, [search])

  // Save filters without removing profile tab or week parameters.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)

    if (debouncedSearch) params.set('search', debouncedSearch)
    else params.delete('search')

    if (statusFilter !== 'All') params.set('status', statusFilter)
    else params.delete('status')

    if (sortBy !== 'name') params.set('sort', sortBy)
    else params.delete('sort')

    if (currentPage > 1) params.set('page', currentPage)
    else params.delete('page')

    if (showTestAccounts) params.set('test', '1')
    else params.delete('test')

    if (trekFilter === 'Available') {
      params.set('has_treks', 'true')
    } else if (trekFilter === 'Unavailable') {
      params.set('has_treks', 'false')
    } else {
      params.delete('has_treks')
    }

    if (selectedVendor) {
      params.set('id', selectedVendor.id)
    } else {
      params.delete('id')
      params.delete('tab')
      params.delete('week')
    }

    const query = params.toString()

    window.history.replaceState(
      {},
      '',
      query
        ? `${window.location.pathname}?${query}`
        : window.location.pathname
    )
  }, [
    debouncedSearch,
    statusFilter,
    sortBy,
    currentPage,
    showTestAccounts,
    trekFilter,
    selectedVendor,
  ])

  // Restore state when browser Back or Forward is used.
  useEffect(() => {
    const handlePopState = () => {
      const state = readURL()

      setSearch(state.search)
      setDebouncedSearch(state.search)
      setStatusFilter(state.status)
      setSortBy(state.sort)
      setCurrentPage(state.page)
      setShowTestAccounts(state.test)
      setTrekFilter(state.trek)

      const vendor = vendors.find(
        (item) => String(item.id) === state.id
      )

      setSelectedVendor(vendor || null)
      setInvalidVendorId(
        state.id && !vendor ? state.id : null
      )
    }

    window.addEventListener('popstate', handlePopState)

    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  const openVendor = (vendor) => {
    setSelectedVendor(vendor)
    setInvalidVendorId(null)

    const params = new URLSearchParams(window.location.search)
    params.set('id', vendor.id)
    params.delete('tab')
    params.delete('week')

    window.history.pushState(
      {},
      '',
      `${window.location.pathname}?${params.toString()}`
    )
  }

  const backToDashboard = () => {
    setSelectedVendor(null)
    setInvalidVendorId(null)

    const params = new URLSearchParams(window.location.search)
    params.delete('id')
    params.delete('tab')
    params.delete('week')

    const query = params.toString()

    window.history.replaceState(
      {},
      '',
      query
        ? `${window.location.pathname}?${query}`
        : window.location.pathname
    )
  }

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

    const matchesSummary =
      summaryFilter === 'All' ||
      (summaryFilter === 'Active' && vendor.status === 'Active') ||
      (summaryFilter === 'Waiting' && vendor.status === 'Waiting') ||
      (summaryFilter === 'Blocked' &&
        ['Suspended', 'Banned'].includes(vendor.status)) ||
      (summaryFilter === 'Payout Problems' &&
        vendor.payoutProblem === true)

    const hasTreks =
      Number(vendor.trekCount ?? vendor.treks?.length ?? 0) > 0

    const matchesTreks =
      trekFilter === 'All' ||
      (trekFilter === 'Available' && hasTreks) ||
      (trekFilter === 'Unavailable' && !hasTreks)

    const matchesTest =
      showTestAccounts || !vendor.isTest

    return (
      matchesSearch &&
      matchesStatus &&
      matchesSummary &&
      matchesTreks &&
      matchesTest
    )
  })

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

      default:
        return String(a.name || '').localeCompare(String(b.name || ''))
    }
  })

  const totalPages = Math.ceil(sortedVendors.length / vendorsPerPage)
  const safePage = Math.min(currentPage, Math.max(totalPages, 1))
  const startIndex = (safePage - 1) * vendorsPerPage

  const currentVendors = sortedVendors.slice(
    startIndex,
    startIndex + vendorsPerPage
  )

  const exportCSV = () => {
    const headers = [
      'ID', 'Vendor Name', 'VIN', 'City',
      'Phone', 'Email', 'Status', 'Joined Date',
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

  const stats = [
    {
      title: 'All Vendors',
      value: vendors.length,
      icon: Users,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Active',
      value: vendors.filter((v) => v.status === 'Active').length,
      icon: UserCheck,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Waiting',
      value: vendors.filter((v) => v.status === 'Waiting').length,
      icon: Clock,
      color: 'bg-yellow-100 text-yellow-600',
    },
    {
      title: 'Suspended / Banned',
      value: vendors.filter((v) =>
        ['Suspended', 'Banned'].includes(v.status)
      ).length,
      icon: Ban,
      color: 'bg-red-100 text-red-600',
    },
    {
      title: 'Payout Problems',
      value: vendors.filter((v) => v.payoutProblem === true).length,
      icon: AlertCircle,
      color: 'bg-orange-100 text-orange-600',
    },
  ]

  const handleSummaryFilter = (filter) => {
    setSummaryFilter(filter)
    setStatusFilter('All')
    setCurrentPage(1)
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <main className="flex-1 min-w-0">
        <Header />

        <div className="p-6 space-y-6">
          {selectedVendor ? (
            <div>
              <button
                type="button"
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
          ) : invalidVendorId ? (
            <div className="rounded-xl border bg-white p-6">
              <h2 className="text-xl font-semibold text-red-600">
                Vendor not found
              </h2>

              <p className="mt-2 text-gray-600">
                No vendor exists with ID {invalidVendorId}.
              </p>

              <button
                type="button"
                onClick={backToDashboard}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white"
              >
                Back to Dashboard
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
                {stats.map((stat) => {
                  const filterValue = {
                    'All Vendors': 'All',
                    Active: 'Active',
                    Waiting: 'Waiting',
                    'Suspended / Banned': 'Blocked',
                    'Payout Problems': 'Payout Problems',
                  }[stat.title]

                  return (
                    <button
                      key={stat.title}
                      type="button"
                      onClick={() => handleSummaryFilter(filterValue)}
                      aria-pressed={summaryFilter === filterValue}
                      className={`rounded-xl text-left focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        summaryFilter === filterValue
                          ? 'ring-2 ring-blue-500'
                          : ''
                      }`}
                    >
                      <StatCard {...stat} />
                    </button>
                  )
                })}
              </div>

              <div className="bg-white p-4 rounded-xl border flex flex-col md:flex-row gap-4">
                <input
                  type="text"
                  placeholder="Search by name, VIN, phone, email or ID..."
                  value={search}
                  aria-label="Search vendors"
                  onChange={(e) => {
                    setSearch(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="flex-1 border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />

                <select
                  value={statusFilter}
                  aria-label="Filter by status"
                  onChange={(e) => {
                    setStatusFilter(e.target.value)
                    setSummaryFilter('All')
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
                  value={trekFilter}
                  aria-label="Filter by trek availability"
                  onChange={(e) => {
                    setTrekFilter(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="border rounded-lg px-4 py-3 bg-white"
                >
                  <option value="All">All Treks</option>
                  <option value="Available">Has Treks</option>
                  <option value="Unavailable">No Treks</option>
                </select>

                <select
                  value={sortBy}
                  aria-label="Sort vendors"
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
                  type="button"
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
                    type="button"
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
                    type="button"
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
