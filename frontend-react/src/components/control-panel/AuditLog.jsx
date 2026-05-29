import { Calendar, Search } from 'lucide-react'

// Relative time helper
function getRelativeTime(timestamp) {
  if (!timestamp) return 'Never'
  const parsed = new Date(timestamp)
  const now = new Date()
  const diffMs = now - parsed
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHr = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHr / 24)

  if (diffSec < 60) return 'Just now'
  if (diffMin < 60) return `${diffMin}m ago`
  if (diffHr < 24) return `${diffHr}h ago`
  if (diffDay < 30) return `${diffDay}d ago`
  
  return parsed.toLocaleDateString()
}

export default function AuditLog({ logs, actionFilter, setActionFilter, userSearch, setUserSearch }) {
  return (
    <div className="rounded-xl border border-[#E8DDD0] overflow-hidden bg-[#FFFDF9] flex flex-col flex-1">
      
      {/* Header and filters */}
      <div className="p-4 border-b border-[#E8DDD0] bg-[#F5EFE6] space-y-3">
        <div className="text-xs font-bold text-[#3D2B1F]">Live System Audit Logs</div>
        
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[150px]">
            <Search size={12} className="absolute left-2.5 top-2.5 text-[#C4922A]" />
            <input 
              type="text" 
              placeholder="Filter by user name..." 
              value={userSearch}
              onChange={e => setUserSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[#E8DDD0] text-xs text-[#3D2B1F] outline-none focus:border-[#C4922A]"
              style={{ background: '#FAF7F2' }}
            />
          </div>

          <select 
            value={actionFilter} 
            onChange={e => setActionFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-[#E8DDD0] text-xs text-[#3D2B1F] bg-[#FAF7F2] outline-none"
          >
            <option value="All">All Action Types</option>
            <option value="upload">Upload</option>
            <option value="analysis">Analysis</option>
            <option value="feedback">Feedback</option>
            <option value="login">Login</option>
            <option value="admin">Admin Actions</option>
          </select>
        </div>
      </div>

      {/* Logs feed */}
      <div className="divide-y divide-[#E8DDD0] overflow-y-auto max-h-[300px]">
        {!logs || logs.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#7A5C44]">No audit logs matched your filters.</div>
        ) : (
          logs.map(log => (
            <div key={log.id} className="p-4 hover:bg-[#FAF7F2] transition-colors text-xs flex justify-between items-start gap-4">
              <div className="space-y-1">
                <div className="font-semibold text-[#3D2B1F]">{log.label}</div>
                <div className="text-[10px] text-[#7A5C44]">
                  By <span className="font-semibold">{log.userName}</span> ({log.userEmail}) · <span className="uppercase font-bold text-[9px] px-1.5 py-0.5 rounded bg-[#FAF7F2] border border-[#E8DDD0]">{log.type}</span>
                </div>
              </div>
              <div className="text-[10px] text-[#7A5C44] flex items-center gap-1 group relative flex-shrink-0 cursor-help">
                <Calendar size={10} /> 
                <span className="border-b border-dashed border-[#7A5C44]/40">
                  {getRelativeTime(log.createdAt)}
                </span>
                <span className="pointer-events-none absolute bottom-5 right-0 z-10 scale-0 transition-all rounded bg-gray-900 px-2 py-1 text-[9px] text-white group-hover:scale-100 whitespace-nowrap shadow-md">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  )
}
