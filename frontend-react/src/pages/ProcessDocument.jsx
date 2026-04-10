import { useState } from 'react'
import { Loader2, CheckCircle2, Upload } from 'lucide-react'
import { SAMPLE_DOCUMENT } from '../data/mockData'

const TOTAL_PHASES = 9

export default function ProcessDocument({ onNavigate }) {
  const [tab,      setTab]      = useState('paste')
  const [text,     setText]     = useState('')
  const [dragging, setDragging] = useState(false)
  const [fileName, setFileName] = useState(null)
  const [running,  setRunning]  = useState(false)
  const [progress, setProgress] = useState(0)
  const [done,     setDone]     = useState(false)

  const loadSample = () => { setText(SAMPLE_DOCUMENT); setTab('paste') }

  const processDoc = async () => {
    if (!text.trim() && !fileName) return
    setRunning(true); setDone(false); setProgress(0)
    const step = 6000 / TOTAL_PHASES
    for (let i = 0; i < TOTAL_PHASES; i++) {
      await new Promise(r => setTimeout(r, step))
      setProgress(Math.round(((i + 1) / TOTAL_PHASES) * 100))
    }
    try {
      const res  = await fetch('/api/process', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ text }) })
      await res.json()
    } catch { /* mock */ }
    setRunning(false); setDone(true)
  }

  const handleDrop = e => {
    e.preventDefault(); setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) { setFileName(file.name); readFile(file) }
  }
  const readFile = file => {
    const reader = new FileReader()
    reader.onload = e => setText(e.target.result)
    reader.readAsText(file)
  }

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#3D2B1F]">Analyze Document</h1>
        <p className="text-sm text-[#7A5C44] mt-1">Upload or paste a document to extract structured data.</p>
      </div>

      {/* Tab */}
      <div className="flex gap-1 p-1 rounded-xl w-fit border border-[#E8DDD0]" style={{ background:'#F5EFE6' }}>
        {['paste','upload'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${tab===t ? 'text-white' : 'text-[#7A5C44] hover:text-[#3D2B1F]'}`}
            style={tab===t ? { background:'#C4922A' } : {}}>
            {t === 'paste' ? 'Paste Text' : 'Upload File'}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="rounded-2xl border border-[#E8DDD0] overflow-hidden" style={{ background:'#FFFDF9' }}>
        {tab === 'paste' ? (
          <textarea value={text} onChange={e => setText(e.target.value)}
            placeholder="Paste your document here…"
            className="w-full p-5 text-sm text-[#3D2B1F] placeholder:text-[#C4922A]/40 outline-none resize-none leading-relaxed"
            style={{ minHeight:'220px', background:'transparent' }} />
        ) : (
          <div
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center p-12 transition-colors ${dragging ? 'bg-[#FDF6EC]' : ''}`}
            style={{ minHeight:'220px' }}>
            <Upload size={32} className="text-[#C4922A] mb-3 opacity-60" />
            <p className="text-sm text-[#3D2B1F] font-medium">
              {fileName ? `${fileName}` : 'Drop file here'}
            </p>
            <p className="text-xs text-[#7A5C44] mt-1">TXT · PDF · PNG · JPG</p>
            <label className="mt-4 px-4 py-2 rounded-xl text-sm font-medium border border-[#C4922A] text-[#C4922A] hover:bg-[#C4922A] hover:text-white transition-colors cursor-pointer">
              Browse
              <input type="file" className="hidden" accept=".txt,.pdf,.png,.jpg"
                onChange={e => { const f=e.target.files[0]; if(f){setFileName(f.name);readFile(f)} }} />
            </label>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button onClick={loadSample}
          className="px-4 py-2.5 rounded-xl text-sm border border-[#E8DDD0] text-[#7A5C44] hover:border-[#C4922A] hover:text-[#C4922A] transition-colors">
          Load Sample
        </button>
        <button onClick={processDoc} disabled={running || (!text.trim() && !fileName)}
          className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-40 flex items-center justify-center gap-2 transition-opacity"
          style={{ background:'#C4922A' }}>
          {running ? <><Loader2 size={15} className="animate-spin" /> Analyzing…</> : 'Analyze Document'}
        </button>
      </div>

      {/* Progress — just a bar, no phases */}
      {running && (
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-[#7A5C44]">
            <span>Processing…</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-[#E8DDD0] overflow-hidden">
            <div className="h-full rounded-full transition-all duration-500" style={{ width:`${progress}%`, background:'#C4922A' }} />
          </div>
        </div>
      )}

      {/* Done */}
      {done && (
        <div className="rounded-2xl p-5 border border-[#7A9E7E] flex items-center justify-between"
          style={{ background:'rgba(122,158,126,0.06)' }}>
          <div className="flex items-center gap-3">
            <CheckCircle2 size={18} className="text-[#7A9E7E] flex-shrink-0" />
            <span className="text-sm font-medium text-[#3D2B1F]">Document ready</span>
          </div>
          <div className="flex gap-2">
            <button onClick={() => onNavigate('results')}
              className="px-3 py-1.5 rounded-lg text-xs border border-[#E8DDD0] text-[#7A5C44] hover:border-[#C4922A] hover:text-[#C4922A] transition-colors">
              Review Data
            </button>
            <button onClick={() => onNavigate('json')}
              className="px-3 py-1.5 rounded-lg text-xs text-white"
              style={{ background:'#C4922A' }}>
              Export
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
