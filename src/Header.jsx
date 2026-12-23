import { useRole } from './useRole'
import { Bell } from 'lucide-react'

function Header() {
  const { role, setRole } = useRole()

  return (
    <header className="bg-white border-b px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
      <div>
        <h2 className="text-xl font-bold text-slate-800">
          Vendor Management
        </h2>
        <p className="text-sm text-slate-500">
          Manage your vendors and operations
        </p>
      </div>

      <div className="flex items-center gap-4">
        <label className="text-sm font-medium text-slate-600">
          User Role:
        </label>

        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="border rounded-lg px-3 py-2 bg-white"
        >
          <option value="Admin">Admin</option>
          <option value="Support">Support</option>
          <option value="Finance">Finance</option>
        </select>

        <button
          aria-label="Notifications"
          className="text-slate-600 hover:text-blue-600"
        >
          <Bell size={22} />
        </button>

        <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
          A
        </div>
      </div>
    </header>
  )
}

export default Header
