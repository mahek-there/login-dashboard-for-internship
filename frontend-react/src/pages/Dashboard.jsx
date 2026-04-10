import { ACTIVITY } from '../data/mockData'

export default function Dashboard({ onNavigate }) {
  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6">

      {/* Welcome */}
      <div className="rounded-2xl p-8 border border-[#E8DDD0]"
        style={{ background: 'linear-gradient(135deg,#FDF6EC,#FFFDF9)' }}>
        <div className="text-xs font-semibold text-[#C4922A] uppercase tracking-widest mb-3">SAP FinTech</div>
        <h1 className="text-2xl font-bold text-[#3D2B1F] leading-snug mb-2">
          Financial Document Processing
        </h1>
        <p className="text-sm text-[#7A5C44] leading-relaxed">
          Upload any financial document and receive clean, structured data — ready for your SAP system.
        </p>
        <button
          onClick={() => onNavigate && onNavigate('process')}
          className="mt-6 px-6 py-2.5 rounded-xl text-white text-sm font-semibold transition-opacity hover:opacity-90"
          style={{ background: '#C4922A' }}>
          Get Started →
        </button>
      </div>

      {/* Recent Documents */}
      <div className="rounded-2xl border border-[#E8DDD0]" style={{ background: '#FFFDF9' }}>
        <div className="px-5 py-4 border-b border-[#E8DDD0]">
          <div className="text-sm font-semibold text-[#3D2B1F]">Recent Documents</div>
        </div>
        <div className="divide-y divide-[#E8DDD0]">
          {ACTIVITY.map(a => (
            <div key={a.id} className="flex items-center justify-between px-5 py-3">
              <div>
                <div className="text-sm font-medium text-[#3D2B1F]">{a.id}</div>
                <div className="text-xs text-[#7A5C44] mt-0.5">{a.type}</div>
              </div>
              <div className="text-xs text-[#7A5C44]">{a.time}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
