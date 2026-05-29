import { useState } from 'react'
import { FileWarning, Check } from 'lucide-react'

function JsonBlock({ data, label, documentId }) {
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
    a.download = `${label.toLowerCase().replace(/\s+/g,'-')}-${documentId || 'EXPORT'}.json`
    a.click()
  }

  return (
    <div className="rounded-2xl border border-[#E8DDD0] overflow-hidden flex flex-col" style={{ background:'#FFFDF9' }}>
      <div className="px-5 py-3 border-b border-[#E8DDD0] flex items-center justify-between" style={{ background:'#F5EFE6' }}>
        <div className="text-xs font-bold text-[#3D2B1F]">{label}</div>
        <div className="flex gap-2">
          <button onClick={copy}
            className="text-[10px] px-2.5 py-1 rounded-lg border border-[#E8DDD0] text-[#7A5C44] hover:border-[#C4922A] hover:text-[#C4922A] transition-colors bg-[#FAF7F2] font-medium flex items-center gap-1">
            {copied ? <><Check size={10} /> Copied</> : 'Copy'}
          </button>
          <button onClick={download}
            className="text-[10px] px-2.5 py-1 rounded-lg border border-[#E8DDD0] text-[#7A5C44] hover:border-[#C4922A] hover:text-[#C4922A] transition-colors bg-[#FAF7F2] font-medium">
            Download
          </button>
        </div>
      </div>
      <div className="overflow-y-auto p-5 bg-[#faf8f5] border-t border-[#E8DDD0]" style={{ maxHeight:'380px' }}>
        <pre className="text-[11px] leading-relaxed font-mono whitespace-pre-wrap text-[#7A5C44]">{json}</pre>
      </div>
    </div>
  )
}

function ConfirmModal({ onClose, onConfirm }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="rounded-2xl p-6 border border-[#E8DDD0] w-full max-w-sm shadow-2xl bg-[#FFFDF9]">
        <h2 className="text-base font-bold text-[#3D2B1F] mb-2">Send to SAP?</h2>
        <p className="text-sm text-[#7A5C44] mb-6">This will submit the structured data to your configured SAP system.</p>
        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-[#E8DDD0] text-sm text-[#7A5C44] hover:bg-[#F5EFE6] transition-colors"
          >
            Cancel
          </button>
          <button onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-opacity hover:opacity-90"
            style={{ background:'#C4922A' }}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  )
}

export default function JSONOutput({ activeDoc, showToast }) {
  const [modal, setModal] = useState(false)

  if (!activeDoc) {
    return (
      <div className="p-8 max-w-2xl mx-auto space-y-6 flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-16 h-16 rounded-full flex items-center justify-center text-[#C4922A] bg-amber-50 border border-amber-200 shadow-md">
          <FileWarning size={28} />
        </div>
        <div className="space-y-2">
          <h2 className="text-lg font-bold text-[#3D2B1F]">No exports ready</h2>
          <p className="text-sm text-[#7A5C44] max-w-sm">
            Analyze a financial document first to construct SAP RFC-compliant JSON payloads.
          </p>
        </div>
      </div>
    )
  }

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
          className="px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition-opacity hover:opacity-90 shadow-md"
          style={{ background:'#C4922A' }}>
          Send to SAP
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <JsonBlock data={activeDoc.original_json} label="SAP Export Payload (Original)" documentId={activeDoc.document_id} />
        <JsonBlock data={activeDoc.masked_json} label="PII-Masked Internal Reference" documentId={activeDoc.document_id} />
      </div>

      {modal && <ConfirmModal onClose={() => setModal(false)} onConfirm={handleSend} />}
    </div>
  )
}
