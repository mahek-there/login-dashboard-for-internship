import { useState, useEffect } from 'react'
import { Upload, FileText, Loader2, CheckCircle2, Circle } from 'lucide-react'
import { SAMPLE_DOCUMENT } from '../data/mockData'

const PHASES = [
  { id: 1, label: 'Document Ingestion' },
  { id: 2, label: 'Language Detection' },
  { id: 3, label: 'Entity Recognition' },
  { id: 4, label: 'PII Token Masking' },
  { id: 5, label: 'Schema Mapping' },
  { id: 6, label: 'AI Enrichment', note: '🔒 No raw PII sent to Gemini' },
  { id: 7, label: 'Token Restoration' },
  { id: 8, label: 'ABAP Validation' },
  { id: 9, label: 'Output Generation' },
]

export default function ProcessDocument({ onNavigate }) {
  const [tab,       setTab]       = useState('paste')
  const [text,      setText]      = useState('')
  const [dragging,  setDragging]  = useState(false)
  const [fileName,  setFileName]  = useState(null)
  const [running,   setRunning]   = useState(false)
  const [progress,  setProgress]  = useState(0)
  const [phases,    setPhases]    = useState({})   // { phaseId: 'pending'|'active'|'done' }
  const [done,      setDone]      = useState(false)
  const [apiResult, setApiResult] = useState(null)

  const loadSample = () => { setText(SAMPLE_DOCUMENT); setTab('paste') }

  const processDoc = async () => {
    if (!text.trim() && !fileName) return
    setRunning(true); setDone(false); setPhases({}); setProgress(0); setApiResult(null)

    // Animate 9 phases over 6 seconds
    const delay = 6000 / PHASES.length
    for (let i = 0; i < PHASES.length; i++) {
      const id = PHASES[i].id
      setPhases(p => ({ ...p, [id]: 'active' }))
      setProgress(Math.round(((i) / PHASES.length) * 100))
      await new Promise(r => setTimeout(r, delay))
      setPhases(p => ({ ...p, [id]: 'done' }))
      setProgress(Math.round(((i + 1) / PHASES.length) * 100))
    }

    // Call real backend if available
    try {
      const res  = await fetch('/api/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })
      const data = await res.json()
      if (data.success) setApiResult(data)
    } catch { /* use mock only */ }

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

  const phaseStatus = id => phases[id] || 'pending'

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#3D2B1F]">Process Document</h1>
        <p className="text-sm text-[#7A5C44] mt-1">Upload or paste a TDS/TCS document to run through the 9-phase pipeline.</p>
      </div>

      {/* Tab toggle */}
      <div className="flex gap-1 p-1 rounded-xl border border-[#E8DDD0] w-fit" style={{ background: '#F5EFE6' }}>
        {['paste','upload'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${tab===t ? 'text-white shadow-sm' : 'text-[#7A5C44] hover:text-[#3D2B1F]'}`}
            style={tab===t ? { background:'#C4922A' } : {}}>
            {t === 'paste' ? '📝 Paste Text' : '📁 Upload File'}
          </button>
        ))}
      </div>

      {/* Input area */}
      <div className="rounded-2xl border border-[#E8DDD0] overflow-hidden card-shadow" style={{ background:'#FFFDF9' }}>
        {tab === 'paste' ? (
          <textarea value={text} onChange={e => setText(e.target.value)}
            placeholder="Paste your invoice, PO, or TDS/TCS document text here…"
            className="w-full p-4 text-sm text-[#3D2B1F] placeholder:text-[#7A5C44] outline-none resize-none font-mono leading-relaxed"
            style={{ minHeight: '200px', background:'transparent' }}
          />
        ) : (
          <div
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center p-12 transition-colors ${dragging ? 'bg-[#FDF6EC]' : ''}`}
            style={{ minHeight: '200px' }}>
            <Upload size={40} className="text-[#C4922A] mb-3" />
            <p className="text-sm font-medium text-[#3D2B1F]">
              {fileName ? `✅ ${fileName}` : 'Drop your file here'}
            </p>
            <p className="text-xs text-[#7A5C44] mt-1">TXT · PDF · PNG · JPG</p>
            <label className="mt-4 px-4 py-2 rounded-xl text-sm font-medium border border-[#C4922A] text-[#C4922A] hover:bg-[#C4922A] hover:text-white transition-colors cursor-pointer">
              Browse Files
              <input type="file" className="hidden" accept=".txt,.pdf,.png,.jpg"
                onChange={e => { const f=e.target.files[0]; if(f){setFileName(f.name);readFile(f)} }} />
            </label>
          </div>
        )}
      </div>

      {/* Buttons */}
      <div className="flex gap-3">
        <button onClick={loadSample}
          className="px-4 py-2 rounded-xl text-sm font-medium border border-[#C4922A] text-[#C4922A] hover:bg-[#FDF6EC] transition-colors">
          📄 Load Sample Data
        </button>
        <button onClick={processDoc} disabled={running || (!text.trim() && !fileName)}
          className="flex-1 py-3 rounded-xl text-white text-sm font-semibold disabled:opacity-50 transition-opacity flex items-center justify-center gap-2"
          style={{ background: '#C4922A' }}>
          {running ? <><Loader2 size={16} className="animate-spin" /> Processing…</> : '⚡ Process Document'}
        </button>
      </div>

      {/* Pipeline */}
      {(running || done) && (
        <div className="rounded-2xl p-5 border border-[#E8DDD0] card-shadow space-y-4" style={{ background:'#FFFDF9' }}>
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#3D2B1F]">Processing Pipeline</span>
            <span className="text-xs text-[#7A5C44]">{progress}%</span>
          </div>
          {/* Progress bar */}
          <div className="h-2 rounded-full bg-[#E8DDD0] overflow-hidden">
            <div className="h-full rounded-full transition-all duration-500"
              style={{ width:`${progress}%`, background:'#C4922A' }} />
          </div>
          {/* Phases */}
          <div className="grid grid-cols-3 gap-2">
            {PHASES.map(ph => {
              const s = phaseStatus(ph.id)
              return (
                <div key={ph.id} className={`rounded-xl p-3 border text-xs transition-all ${
                  s==='done'    ? 'border-[#7A9E7E] bg-[#7A9E7E]/10' :
                  s==='active'  ? 'border-[#C4922A] bg-[#C4922A]/10' :
                                  'border-[#E8DDD0]'}`}>
                  <div className="flex items-center gap-2">
                    {s==='done'    ? <CheckCircle2 size={14} className="text-[#7A9E7E] flex-shrink-0" /> :
                     s==='active'  ? <Loader2 size={14} className="text-[#C4922A] animate-spin flex-shrink-0" /> :
                                     <Circle size={14} className="text-[#E8DDD0] flex-shrink-0" />}
                    <span className={`font-medium ${s==='done'?'text-[#4A7A4E]':s==='active'?'text-[#9D7320]':'text-[#7A5C44]'}`}>
                      Phase {ph.id}
                    </span>
                  </div>
                  <div className="mt-1 text-[#7A5C44] leading-tight">{ph.label}</div>
                  {ph.note && <div className="mt-1 text-[10px] text-[#C4922A]">{ph.note}</div>}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Success banner */}
      {done && (
        <div className="rounded-2xl p-4 border border-[#7A9E7E] flex items-center justify-between"
          style={{ background:'#7A9E7E'/10, backgroundColor:'rgba(122,158,126,0.1)' }}>
          <div className="flex items-center gap-3">
            <CheckCircle2 size={20} className="text-[#7A9E7E]" />
            <div>
              <div className="text-sm font-semibold text-[#3D2B1F]">Processing Complete!</div>
              <div className="text-xs text-[#7A5C44]">All 9 phases finished. ABAP-ready JSON generated.</div>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => onNavigate('results')}
              className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[#7A9E7E] text-[#4A7A4E] hover:bg-[#7A9E7E]/20 transition-colors">
              View Results
            </button>
            <button onClick={() => onNavigate('json')}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-white transition-opacity"
              style={{ background:'#C4922A' }}>
              View JSON
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
