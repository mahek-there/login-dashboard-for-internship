import { useState } from 'react'
import { ORIGINAL_JSON, MASKED_JSON } from '../data/mockData'

function JsonBlock({ data, label, warning, children }) {
  const json = JSON.stringify(data, null, 2)
  // Simple syntax highlighting
  const highlighted = json
    .replace(/("_abap_integration"|"integration_points"|"target_function_module"|"rfc_destination"|"abap_tables"):/g,
      '<span style="color:#9D7320;font-weight:600">$&</span>')
    .replace(/("(?!_abap)[^"]+"):/g, '<span style="color:#3D2B1F;font-weight:600">$&</span>')
    .replace(/: "([^"]+)"/g, ': <span style="color:#7A5C44">"$1"</span>')
    .replace(/\/\/ ABAP INTEGRATION POINT[^"\\]*/g, s => `<span style="color:#C4922A;font-weight:700">${s}</span>`)

  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(json)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  const download = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([json], { type:'application/json' }))
    a.download = `${label.toLowerCase().replace(/\s+/g,'-')}.json`
    a.click()
  }

  return (
    <div className="rounded-2xl border border-[#E8DDD0] card-shadow overflow-hidden flex flex-col" style={{ background:'#FFFDF9' }}>
      <div className="px-4 py-3 border-b border-[#E8DDD0]" style={{ background:'#F5EFE6' }}>
        <div className="text-sm font-bold text-[#3D2B1F]">{label}</div>
        <div className={`text-xs mt-1 font-medium ${warning ? 'text-[#B85C4A]' : 'text-[#4A7A4E]'}`}>{warning || '✓ PII-Safe — Ready for SAP Dispatch'}</div>
      </div>
      <div className="overflow-y-auto p-4" style={{ maxHeight:'400px' }}>
        <pre className="text-xs leading-relaxed font-mono whitespace-pre-wrap break-all text-[#3D2B1F]"
          dangerouslySetInnerHTML={{ __html: highlighted }} />
      </div>
      <div className="flex gap-2 p-4 border-t border-[#E8DDD0] flex-wrap">
        <button onClick={download}
          className="px-3 py-1.5 rounded-xl text-xs font-medium border border-[#C4922A] text-[#C4922A] hover:bg-[#FDF6EC] transition-colors">
          ⬇ Download JSON
        </button>
        <button onClick={copy}
          className="px-3 py-1.5 rounded-xl text-xs font-medium border border-[#C4922A] text-[#C4922A] hover:bg-[#FDF6EC] transition-colors">
          {copied ? '✅ Copied!' : '📋 Copy to Clipboard'}
        </button>
        {children}
      </div>
    </div>
  )
}

function SAPDispatchModal({ onClose, onConfirm }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background:'rgba(61,43,31,0.4)' }}>
      <div className="rounded-2xl p-6 border border-[#E8DDD0] w-full max-w-md shadow-2xl" style={{ background:'#FFFDF9' }}>
        <h2 className="text-base font-bold text-[#3D2B1F] mb-4">Confirm SAP Dispatch</h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between p-3 rounded-xl border border-[#E8DDD0]" style={{ background:'#F5EFE6' }}>
            <span className="text-[#7A5C44]">Endpoint</span>
            <span className="font-mono text-xs text-[#3D2B1F]">https://sap.company.local:8443/rfc</span>
          </div>
          <div className="flex justify-between p-3 rounded-xl border border-[#E8DDD0]" style={{ background:'#F5EFE6' }}>
            <span className="text-[#7A5C44]">RFC Function</span>
            <span className="font-mono text-xs text-[#3D2B1F]">Z_FINTECH_IMPORT_DOCUMENT</span>
          </div>
          <div className="flex justify-between p-3 rounded-xl border border-[#E8DDD0]" style={{ background:'#F5EFE6' }}>
            <span className="text-[#7A5C44]">Payload Size</span>
            <span className="text-[#3D2B1F]">{JSON.stringify(MASKED_JSON).length} bytes</span>
          </div>
          <div className="flex justify-between p-3 rounded-xl border border-[#E8DDD0]" style={{ background:'#F5EFE6' }}>
            <span className="text-[#7A5C44]">Timestamp</span>
            <span className="text-[#3D2B1F] text-xs">{new Date().toISOString()}</span>
          </div>
          <div className="p-3 rounded-xl border border-[#7A9E7E]/40 bg-[#7A9E7E]/10 text-xs text-[#4A7A4E]">
            ✓ This payload is PII-safe. All sensitive values have been replaced with typed tokens.
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={onClose}
            className="flex-1 py-2 rounded-xl border border-[#E8DDD0] text-sm text-[#7A5C44] hover:bg-[#F5EFE6] transition-colors">
            Cancel
          </button>
          <button onClick={onConfirm}
            className="flex-1 py-2 rounded-xl text-white text-sm font-semibold transition-opacity"
            style={{ background:'#C4922A' }}>
            Confirm Dispatch
          </button>
        </div>
      </div>
    </div>
  )
}

export default function JSONOutput({ showToast }) {
  const [modal, setModal] = useState(false)

  const handleDispatch = () => {
    setModal(false)
    showToast('✅ Successfully dispatched to SAP via RFC Z_FINTECH_IMPORT_DOCUMENT')
  }

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#3D2B1F]">JSON Output</h1>
        <p className="text-sm text-[#7A5C44] mt-1">
          Two JSON files generated — one with originals (internal), one ABAP-safe with tokens only.
          <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-medium bg-[#C4922A]/20 text-[#9D7320]">
            ABAP Integration Points marked with &lt;&lt;AP&gt;&gt; comments
          </span>
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <JsonBlock data={ORIGINAL_JSON} label="File 1: Internal Reference (Original Data)"
          warning="⚠ Contains PII — Internal Use Only" />

        <JsonBlock data={MASKED_JSON} label="File 2: ABAP-Safe (Masked for SAP)">
          <button onClick={() => setModal(true)}
            className="px-3 py-1.5 rounded-xl text-xs font-medium text-white transition-opacity"
            style={{ background:'#7A9E7E' }}>
            🚀 SAP Dispatch
          </button>
        </JsonBlock>
      </div>

      {/* ABAP integration legend */}
      <div className="rounded-2xl p-4 border border-[#C4922A]/30 card-shadow" style={{ background:'rgba(196,146,42,0.06)' }}>
        <div className="text-sm font-bold text-[#3D2B1F] mb-3">🔗 ABAP Integration Points Guide</div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          {[
            { pt:'AP1', desc:'Populate ZTDS_HEADER from tds_data.header[]' },
            { pt:'AP2', desc:'Populate ZTDS_ITEM from tds_data.items[]' },
            { pt:'AP3', desc:'Call BAPI_ACC_DOCUMENT_POST after loading tables' },
            { pt:'AP4', desc:'Raise Z_TDS_PROCESSED event on commit' },
          ].map(a => (
            <div key={a.pt} className="p-3 rounded-xl border border-[#E8DDD0]" style={{ background:'#FFFDF9' }}>
              <div className="font-bold text-[#C4922A] mb-1">&lt;&lt;{a.pt}&gt;&gt;</div>
              <div className="text-[#7A5C44] leading-tight">{a.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {modal && <SAPDispatchModal onClose={() => setModal(false)} onConfirm={handleDispatch} />}
    </div>
  )
}
