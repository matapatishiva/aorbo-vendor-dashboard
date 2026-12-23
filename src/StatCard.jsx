
import { ArrowUpRight } from 'lucide-react'

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="bg-white rounded-xl border p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{title}</p>

        <div className={`p-3 rounded-lg ${color}`}>
          <Icon size={22} />
        </div>
      </div>

      <div className="flex items-center justify-between mt-5">
        <h3 className="text-3xl font-bold text-slate-800">{value}</h3>
        <ArrowUpRight size={18} className="text-slate-400" />
      </div>
    </div>
  )
}

export default StatCard
