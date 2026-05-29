import { FileText, Cpu, Users } from 'lucide-react'

export default function MetricsPanel({ metrics }) {
  if (!metrics) return null

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      
      {/* Total Documents */}
      <div className="rounded-xl border border-[#E8DDD0] p-5 flex items-center gap-4 bg-[#FFFDF9]">
        <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-[#C4922A] flex items-center justify-center">
          <FileText size={20} />
        </div>
        <div>
          <div className="text-[10px] uppercase font-bold text-[#7A5C44] tracking-wider">Processed Documents</div>
          <div className="text-xl font-bold text-[#3D2B1F] mt-0.5">{metrics.total_documents || 0}</div>
        </div>
      </div>

      {/* AI Queries */}
      <div className="rounded-xl border border-[#E8DDD0] p-5 flex items-center gap-4 bg-[#FFFDF9]">
        <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-[#C4922A] flex items-center justify-center">
          <Cpu size={20} />
        </div>
        <div>
          <div className="text-[10px] uppercase font-bold text-[#7A5C44] tracking-wider">AI Queries Processed</div>
          <div className="text-xl font-bold text-[#3D2B1F] mt-0.5">{metrics.ai_query_volume || 0}</div>
        </div>
      </div>

      {/* Top Active Users */}
      <div className="rounded-xl border border-[#E8DDD0] p-5 flex items-center gap-4 bg-[#FFFDF9]">
        <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-[#C4922A] flex items-center justify-center">
          <Users size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] uppercase font-bold text-[#7A5C44] tracking-wider mb-1">Top Active Users</div>
          {metrics.top_active_users && metrics.top_active_users.length > 0 ? (
            <div className="flex gap-1.5 flex-wrap">
              {metrics.top_active_users.slice(0, 3).map((u, idx) => (
                <span key={idx} className="text-[10px] px-2 py-0.5 bg-[#FAF7F2] border border-[#E8DDD0] rounded-md text-[#3D2B1F] truncate" title={`${u.name} (${u.count} actions)`}>
                  {u.name}
                </span>
              ))}
            </div>
          ) : (
            <div className="text-xs text-[#7A5C44]">No activity logs found.</div>
          )}
        </div>
      </div>

    </div>
  )
}
