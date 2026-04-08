import { STATS, ACTIVITY } from '../data/mockData'

const FLOW = [
  { label: 'Document Input',              icon: '📄' },
  { label: 'Local PII Masking',           icon: '🔒' },
  { label: 'AI Processing\n(no raw PII)', icon: '🤖' },
  { label: 'Token Restoration',           icon: '🔓' },
  { label: 'SAP Output',                  icon: '📊' },
]

const STEPS = [
  { n: '01', title: 'Upload or Paste',  desc: 'Drop your TDS invoice, PO, or tax document into the Process page.' },
  { n: '02', title: 'Auto PII Masking', desc: 'All sensitive data (PAN, TAN, names, contacts) is masked locally before any API call.' },
  { n: '03', title: 'Export SAP JSON',  desc: 'Download the ABAP-ready JSON and dispatch directly to your SAP system.' },
]

export default function Dashboard() {
  return (
    <div className="p-6 space-y-6">
      {/* Hero */}
      <div className="rounded-2xl p-6 border border-[#E8DDD0] amber-shadow"
        style={{ background: 'linear-gradient(135deg,#FDF6EC,#FFFDF9)' }}>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-lg font-bold"
            style={{ background: '#C4922A' }}>S</div>
          <div>
            <h1 className="text-xl font-bold text-[#3D2B1F]">PII-Safe Document Engine</h1>
            <p className="text-sm text-[#7A5C44]">Enterprise SAP TDS/TCS processor — privacy by design</p>
          </div>
        </div>
        <p className="text-sm text-[#7A5C44] mt-3 max-w-2xl">
          All personal identifiable information is masked <strong className="text-[#C4922A]">locally</strong> before
          any document reaches Gemini. The AI only sees anonymised tokens — never raw PAN, TAN, names
          or financial identifiers.
        </p>
        <div className="mt-4 flex gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#7A9E7E]/20 text-[#4A7A4E]">✓ Zero PII to AI</span>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#C4922A]/20 text-[#9D7320]">✓ ABAP-Ready JSON</span>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#7A5C44]/15 text-[#7A5C44]">✓ Gemini Powered</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STATS.map(s => (
          <div key={s.label} className="rounded-2xl p-4 border border-[#E8DDD0] card-shadow"
            style={{ background: '#FFFDF9' }}>
            <div className="text-2xl mb-2">{s.icon}</div>
            <div className="text-2xl font-bold text-[#3D2B1F]">{s.value}</div>
            <div className="text-xs text-[#7A5C44] mt-1">{s.label}</div>
            <div className="text-xs text-[#C4922A] mt-1 font-medium">{s.delta}</div>
          </div>
        ))}
      </div>

      {/* Privacy Architecture Flow */}
      <div className="rounded-2xl p-6 border border-[#E8DDD0] card-shadow" style={{ background: '#FFFDF9' }}>
        <h2 className="text-base font-bold text-[#3D2B1F] mb-4">Privacy Architecture Overview</h2>
        <div className="flex flex-wrap items-center gap-3">
          {FLOW.map((step, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-xl border-2 border-[#E8DDD0] flex flex-col items-center justify-center gap-1 hover:border-[#C4922A] transition-colors cursor-default"
                  style={{ background: '#F5EFE6' }}>
                  <span className="text-xl">{step.icon}</span>
                </div>
                <span className="text-xs text-center text-[#7A5C44] mt-2 max-w-[80px] leading-tight whitespace-pre-line font-medium">
                  {step.label}
                </span>
              </div>
              {i < FLOW.length - 1 && (
                <div className="flex items-center -mt-5">
                  <div className="w-8 h-0.5 bg-[#E8DDD0]" />
                  <div className="text-[#C4922A] font-bold text-lg">›</div>
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="mt-4 p-3 rounded-xl text-xs text-[#7A5C44] border border-[#E8DDD0]"
          style={{ background: '#FAF7F2' }}>
          🔒 <strong>Privacy guarantee:</strong> Steps 1–2 run entirely in the Flask backend (local).
          The AI (Step 3) only receives masked tokens. Originals are restored in Step 4 server-side — never sent over the network raw.
        </div>
      </div>

      {/* Quick Start */}
      <div className="rounded-2xl p-6 border border-[#E8DDD0] card-shadow" style={{ background: '#FFFDF9' }}>
        <h2 className="text-base font-bold text-[#3D2B1F] mb-4">Quick Start</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {STEPS.map(s => (
            <div key={s.n} className="rounded-xl p-4 border border-[#E8DDD0] hover:border-[#C4922A] transition-colors"
              style={{ background: '#FAF7F2' }}>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold mb-3"
                style={{ background: '#C4922A' }}>{s.n}</div>
              <div className="font-semibold text-sm text-[#3D2B1F] mb-1">{s.title}</div>
              <div className="text-xs text-[#7A5C44] leading-relaxed">{s.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="rounded-2xl p-6 border border-[#E8DDD0] card-shadow" style={{ background: '#FFFDF9' }}>
        <h2 className="text-base font-bold text-[#3D2B1F] mb-4">Recent Activity</h2>
        <div className="space-y-3">
          {ACTIVITY.map(a => (
            <div key={a.id} className="flex items-center justify-between p-3 rounded-xl border border-[#E8DDD0]"
              style={{ background: '#FAF7F2' }}>
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-[#7A9E7E] flex-shrink-0" />
                <div>
                  <span className="text-sm font-medium text-[#3D2B1F]">{a.id}</span>
                  <span className="text-xs text-[#7A5C44] ml-2">· {a.type}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs text-[#7A5C44]">
                <span className="px-2 py-0.5 rounded-full bg-[#C4922A]/15 text-[#9D7320] font-medium">
                  {a.pii} PII masked
                </span>
                <span>{a.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
