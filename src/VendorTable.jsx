
import { Eye } from 'lucide-react'

function VendorTable({ vendors, onView }) {
  const getStatusStyle = (status) => {
    switch (status) {
      case 'Active':
        return 'bg-green-100 text-green-700'
      case 'Waiting':
        return 'bg-yellow-100 text-yellow-700'
      case 'Suspended':
        return 'bg-orange-100 text-orange-700'
      case 'Banned':
        return 'bg-red-100 text-red-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className="bg-white rounded-xl border overflow-hidden">
      <div className="p-5 border-b">
        <h2 className="text-lg font-bold text-slate-800">
          Vendor List
        </h2>
        <p className="text-sm text-slate-500">
          View and manage registered vendors.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="p-4">Vendor</th>
              <th className="p-4">VIN</th>
              <th className="p-4">City</th>
              <th className="p-4">Status</th>
              <th className="p-4">Treks</th>
              <th className="p-4">Bookings</th>
              <th className="p-4">Sales</th>
              <th className="p-4">Joined Date</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>

          <tbody>
            {vendors.map((vendor) => (
              <tr
                key={vendor.id}
                className="border-t hover:bg-slate-50"
              >
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                      {vendor.name?.charAt(0)?.toUpperCase() || 'V'}
                    </div>
                    <span className="font-medium text-slate-800">
                      {vendor.name}
                    </span>
                  </div>
                </td>

                <td className="p-4">{vendor.vin || '—'}</td>

                <td className="p-4">
                  {vendor.city || vendor.business?.city || '—'}
                </td>

                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(vendor.status)}`}>
                    {vendor.status}
                  </span>
                </td>

                <td className="p-4">
                  {vendor.trekCount ?? vendor.treks?.length ?? 0}
                </td>

                <td className="p-4">
                  {vendor.bookingCount ?? vendor.bookings?.length ?? 0}
                </td>

                <td className="p-4">
                  ₹{Number(vendor.totalSales || 0).toLocaleString('en-IN')}
                </td>

                <td className="p-4">{vendor.joinedDate}</td>

                <td className="p-4">
                  <button
                    onClick={() => onView(vendor)}
                    aria-label={`View ${vendor.name}`}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <Eye size={18} />
                  </button>
                </td>
              </tr>
            ))}

            {vendors.length === 0 && (
              <tr>
                <td colSpan="9" className="p-6 text-center text-gray-500">
                  No vendors found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default VendorTable
