
import {
  LayoutDashboard,
  Users,
  Wallet,
  Settings,
} from 'lucide-react'

function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-slate-900 text-white p-5">
      <h1 className="text-2xl font-bold mb-10">AORBO TREKS</h1>

      <nav className="space-y-3">
        <div className="flex items-center gap-3 bg-blue-600 p-3 rounded-lg">
          <LayoutDashboard size={20} />
          Dashboard
        </div>

        <div className="flex items-center gap-3 p-3">
          <Users size={20} />
          Vendors
        </div>

        <div className="flex items-center gap-3 p-3">
          <Wallet size={20} />
          Payments
        </div>

        <div className="flex items-center gap-3 p-3">
          <Settings size={20} />
          Settings
        </div>
      </nav>
    </aside>
  )
}

export default Sidebar
