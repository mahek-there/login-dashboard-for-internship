import { useState } from 'react'
import { MASKED_JSON } from '../data/mockData'

function JsonBlock({ data, label, children }) {
  const json = JSON.stringify(data, null, 2)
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
    <div className="rounded-2xl border border-[#E8DDD0] overflow-hidden flex flex-col" style={{ background:'#FFFDF9' }}>
      <div className="px-5 py-3 border-b border-[#E8DDD0] flex items-center justify-between" style={{ background:'#F5EFE6' }}>
        <div className="text-sm font-semibold text-[#3D2B1F]">{label}</div>
        <div className="flex gap-2">
          <button onClick={copy}
            className="text-xs px-3 py-1.5 rounded-lg border border-[#E8DDD0] text-[#7A5C44] hover:border-[#C4922A] hover:text-[#C4922A] transition-colors">
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button onClick={download}
            className="text-xs px-3 py-1.5 rounded-lg border border-[#E8DDD0] text-[#7A5C44] hover:border-[#C4922A] hover:text-[#C4922A] transition-colors">
            Download
          </button>
          {children}
        </div>
      </div>
      <div className="overflow-y-auto p-5" style={{ maxHeight:'380px' }}>
        <pre className="text-xs leading-relaxed font-mono whitespace-pre-wrap text-[#7A5C44]">{json}</pre>
      </div>
    </div>
  )
}

function ConfirmModal({ onClose, onConfirm }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background:'rgba(61,43,31,0.35)' }}>
      <div className="rounded-2xl p-6 border border-[#E8DDD0] w-full max-w-sm shadow-2xl" style={{ background:'#FFFDF9' }}>
        <h2 className="text-base font-bold text-[#3D2B1F] mb-2">Send to SAP?</h2>
        <p className="text-sm text-[#7A5C44] mb-6">This will submit the structured data to your configured SAP system.</p>
        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-[#E8DDD0] text-sm text-[#7A5C44] hover:bg-[#F5EFE6] transition-colors">
            Cancel
          </button>
          <button onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold"
            style={{ background:'#C4922A' }}>
            Confirm
          </button>
        </div>
      </div>
    </div>
  )
}

export default function JSONOutput({ showToast }) {
  const [modal, setModal] = useState(false)

  const handleSend = () => {
    setModal(false)
    showToast('Document sent to SAP successfully')
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#3D2B1F]">Export</h1>
          <p className="text-sm text-[#7A5C44] mt-1">Review and send your structured data to SAP.</p>
        </div>
        <button onClick={() => setModal(true)}
          className="px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition-opacity hover:opacity-90"
          style={{ background:'#C4922A' }}>
          Send to SAP
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <JsonBlock data={MASKED_JSON} label="SAP Export" />
        <JsonBlock data={MASKED_JSON} label="Internal Reference" />
      </div>

      {modal && <ConfirmModal onClose={() => setModal(false)} onConfirm={handleSend} />}
    </div>
  )
}
