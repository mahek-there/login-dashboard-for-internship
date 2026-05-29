import { CheckCircle2, AlertTriangle, EyeOff, Loader2 } from 'lucide-react'
import FeedbackWidget from '../components/FeedbackWidget'
import LearningBadge from '../components/LearningBadge'
import MaskedIcon from '../components/MaskedIcon'

export default function ProcessDocument({ activeDoc, onNavigate, onOpenUploadModal }) {
  
  if (!activeDoc) {
    return (
      <div className="p-8 max-w-2xl mx-auto space-y-6 flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-16 h-16 rounded-full flex items-center justify-center text-[#C4922A] bg-amber-50 border border-amber-200 shadow-md">
          <EyeOff size={28} />
        </div>
        <div className="space-y-2">
          <h2 className="text-lg font-bold text-[#3D2B1F]">No documents yet</h2>
          <p className="text-sm text-[#7A5C44] max-w-sm">
            Upload any financial document through the Overview dashboard or click below to get started.
          </p>
        </div>
        <button 
          onClick={onOpenUploadModal}
          className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold transition-opacity hover:opacity-90 shadow-md"
          style={{ background: '#C4922A' }}
        >
          Upload Document
        </button>
      </div>
    )
  }

  const { document_id, filename, pii_detected, intent, stages, ai_analysis } = activeDoc

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E8DDD0] pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-bold text-[#3D2B1F]">{document_id || 'DOC-XXXX'}</h1>
            {pii_detected && <MaskedIcon />}
            <LearningBadge />
          </div>
          <p className="text-xs text-[#7A5C44]">
            Filename: <span className="font-semibold text-[#3D2B1F]">{filename || 'statement.txt'}</span> · Intent: <span className="font-semibold text-[#3D2B1F]">{intent || 'GENERAL_QUERY'}</span>
          </p>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={() => onNavigate('results')}
            className="px-4 py-2 rounded-xl text-xs border border-[#E8DDD0] text-[#7A5C44] hover:border-[#C4922A] hover:text-[#C4922A] transition-colors"
          >
            Review Data
          </button>
          <button 
            onClick={() => onNavigate('json')}
            className="px-4 py-2 rounded-xl text-xs text-white transition-opacity hover:opacity-90"
            style={{ background: '#C4922A' }}
          >
            Export
          </button>
        </div>
      </div>

      {/* Grid of pipeline execution stages */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Pipeline Progression */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-[#3D2B1F] uppercase tracking-wider">7-Stage SAP FinTech Pipeline</h3>
          
          <div className="rounded-2xl border border-[#E8DDD0] overflow-hidden" style={{ background: '#FFFDF9' }}>
            <div className="divide-y divide-[#E8DDD0]">
              {stages && stages.map(s => {
                const isWarning = s.status === 'warning'
                const isComplete = s.status === 'complete' || isWarning
                
                return (
                  <div key={s.stage} className="p-4 flex items-start gap-3 hover:bg-[#FAF7F2] transition-colors">
                    {isComplete ? (
                      isWarning ? (
                        <AlertTriangle size={16} className="text-amber-500 mt-0.5 flex-shrink-0" />
                      ) : (
                        <CheckCircle2 size={16} className="text-emerald-500 mt-0.5 flex-shrink-0" />
                      )
                    ) : (
                      <Loader2 size={16} className="text-[#C4922A] animate-spin mt-0.5 flex-shrink-0" />
                    )}
                    <div>
                      <div className="text-xs font-semibold text-[#3D2B1F] flex items-center gap-1.5">
                        <span className="text-[10px] text-[#7A5C44]/60">Stage {s.stage}:</span>
                        {s.name}
                      </div>
                      
                      {s.entities_found !== undefined && (
                        <div className="text-[10px] text-[#7A5C44] mt-0.5">
                          Detected {s.entities_found} entities ({Object.keys(s.entity_types || {}).join(', ')})
                        </div>
                      )}
                      
                      {s.intent !== undefined && (
                        <div className="text-[10px] text-[#7A5C44] mt-0.5">
                          Classification: <span className="font-semibold">{s.intent}</span> ({Math.round((s.confidence ? s.confidence[s.intent] : 1) * 100)}% conf)
                        </div>
                      )}
                      
                      {s.result !== undefined && (
                        <div className="text-[10px] text-[#7A5C44] mt-0.5">
                          Validation score: <span className="font-semibold">{s.result.score}/100</span> ({s.result.valid ? 'Valid' : 'Warnings present'})
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* AI Analysis and Insights */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-[#3D2B1F] uppercase tracking-wider">AI Coprocessor Insights</h3>
          
          <div className="rounded-2xl border border-[#E8DDD0] p-5 space-y-4" style={{ background: '#FFFDF9' }}>
            <div className="text-xs text-[#7A5C44] leading-relaxed whitespace-pre-wrap">
              {ai_analysis || "AI Advisor is evaluating the parsed document structural constraints..."}
            </div>
            
            {/* Thumbs-Up/Down Feedback loop widget */}
            <FeedbackWidget inputReference={intent || 'GENERAL_QUERY'} />
          </div>
        </div>

      </div>

    </div>
  )
}
