import { useState } from 'react'
import { ChevronDown, ChevronRight, Copy } from 'lucide-react'
import { PROMPT_STAGES } from '../data/mockData'

const FULL_PROMPT = PROMPT_STAGES.map(s => `## Stage ${s.id}: ${s.name}\n${s.text}`).join('\n\n')
const CHAR_COUNT  = FULL_PROMPT.length

export default function AIPromptEngine({ showToast }) {
  const [open, setOpen] = useState({})

  const toggle = id => setOpen(o => ({ ...o, [id]: !o[id] }))

  const copyStage = (s, e) => {
    e.stopPropagation()
    navigator.clipboard.writeText(`## Stage ${s.id}: ${s.name}\n${s.text}`)
    showToast(`Copied Stage ${s.id}: ${s.name}`)
  }

  const copyAll = () => {
    navigator.clipboard.writeText(FULL_PROMPT)
    showToast('Full prompt copied to clipboard!')
  }

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#3D2B1F]">Optimised System Prompt — 9 Processing Stages</h1>
          <p className="text-sm text-[#7A5C44] mt-1">
            This prompt is injected with masked data only. <strong className="text-[#C4922A]">No PII ever reaches the Gemini API.</strong>
          </p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <span className="text-xs text-[#7A5C44]">{CHAR_COUNT.toLocaleString()} chars</span>
          <button onClick={copyAll}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-white flex items-center gap-2 transition-opacity hover:opacity-90"
            style={{ background:'#C4922A' }}>
            <Copy size={14} /> Copy Full Prompt
          </button>
        </div>
      </div>

      {/* Privacy badge */}
      <div className="rounded-xl p-3 border border-[#7A9E7E]/40 flex items-center gap-3"
        style={{ background:'rgba(122,158,126,0.08)' }}>
        <span className="text-lg">🔒</span>
        <div className="text-sm">
          <strong className="text-[#4A7A4E]">Zero PII Architecture</strong>
          <span className="text-[#7A5C44] ml-2">— All prompt injections use masked tokens only. Gemini never receives raw personal data.</span>
        </div>
      </div>

      {/* Accordion stages */}
      <div className="space-y-2">
        {PROMPT_STAGES.map(s => (
          <div key={s.id} className="rounded-2xl border border-[#E8DDD0] overflow-hidden card-shadow" style={{ background:'#FFFDF9' }}>
            <button onClick={() => toggle(s.id)}
              className="w-full flex items-center justify-between px-5 py-4 hover:bg-[#FAF7F2] transition-colors text-left"
              aria-expanded={!!open[s.id]}>
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                  style={{ background:'#C4922A' }}>{s.id}</div>
                <span className="font-semibold text-sm text-[#3D2B1F]">Stage {s.id}: {s.name}</span>
              </div>
              {open[s.id] ? <ChevronDown size={16} className="text-[#C4922A]" /> : <ChevronRight size={16} className="text-[#7A5C44]" />}
            </button>

            {open[s.id] && (
              <div className="px-5 pb-4 border-t border-[#E8DDD0]" style={{ background:'#FAF7F2' }}>
                <pre className="mt-3 text-xs leading-relaxed text-[#7A5C44] font-mono whitespace-pre-wrap">
                  {s.text}
                </pre>
                <button onClick={e => copyStage(s, e)}
                  className="mt-3 px-3 py-1.5 text-xs rounded-lg border border-[#C4922A] text-[#C4922A] hover:bg-[#FDF6EC] flex items-center gap-1.5 transition-colors">
                  <Copy size={12} /> Copy Stage {s.id}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
