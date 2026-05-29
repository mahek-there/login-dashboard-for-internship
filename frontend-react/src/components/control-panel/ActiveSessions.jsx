import { Activity, Clock } from 'lucide-react'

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

export default function ActiveSessions({ sessions }) {
  return (
    <div className="rounded-xl border border-[#E8DDD0] overflow-hidden bg-[#FFFDF9]">
      
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#E8DDD0] bg-[#F5EFE6] flex items-center justify-between">
        <div className="text-xs font-bold text-[#3D2B1F] flex items-center gap-1.5">
          <Activity size={14} className="text-emerald-500 animate-pulse" />
          Active Sessions (Online last 15m)
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#E8DDD0] text-[#7A5C44] font-semibold">
          {sessions ? sessions.length : 0} online
        </span>
      </div>

      {/* List */}
      <div className="divide-y divide-[#E8DDD0]">
        {!sessions || sessions.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#7A5C44]">No active users online.</div>
        ) : (
          sessions.map(s => (
            <div key={s.id} className="p-4 flex items-center justify-between hover:bg-[#FAF7F2] transition-colors">
              <div>
                <div className="text-xs font-semibold text-[#3D2B1F]">{s.name}</div>
                <div className="text-[10px] text-[#7A5C44] mt-0.5">{s.email}</div>
              </div>
              <div className="text-[10px] text-[#7A5C44] flex items-center gap-1">
                <Clock size={10} /> Active {getRelativeTime(s.last_action)}
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  )
}
