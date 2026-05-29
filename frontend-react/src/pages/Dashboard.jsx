import { useState, useEffect } from 'react'
import { FileText, Cpu, ThumbsUp, LogIn, Settings, HelpCircle, Loader2 } from 'lucide-react'
import UploadModal from '../components/UploadModal'
import MaskedIcon from '../components/MaskedIcon'

// Relative time helper
function getRelativeTime(timestamp) {
  if (!timestamp) return ''
  const parsed = new Date(timestamp)
  const now = new Date()
  const diffMs = now - parsed
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHr = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHr / 24)

  if (diffSec < 60) return 'Just now'
  if (diffMin < 60) return `${diffMin} min ago`
  if (diffHr < 24) return `${diffHr} hr${diffHr > 1 ? 's' : ''} ago`
  if (diffDay < 30) return `${diffDay} day${diffDay > 1 ? 's' : ''} ago`
  
  return parsed.toLocaleDateString()
}

const ICON_MAP = {
  'upload': FileText,
  'cpu': Cpu,
  'thumbs-up': ThumbsUp,
  'log-in': LogIn,
  'settings': Settings,
}

export default function Dashboard({ onNavigate, onUploadSuccess }) {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)

  const fetchHistory = async () => {
    setLoading(true)
    try {
      const userStr = localStorage.getItem('user')
      const user = userStr ? JSON.parse(userStr) : null
      const userId = user ? user.id : ''

      const token = localStorage.getItem('token')
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {}

      const res = await fetch(`/api/history?userId=${userId}&limit=10`, { headers })
      const data = await res.json()
      if (data.success) {
        setHistory(data.history)
      }
    } catch (err) {
      console.error("Error retrieving activity log:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHistory()
  }, [])

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6">

      {/* Welcome */}
      <div className="rounded-2xl p-8 border border-[#E8DDD0] shadow-sm"
        style={{ background: 'linear-gradient(135deg,#FDF6EC,#FFFDF9)' }}>
        <div className="text-xs font-semibold text-[#C4922A] uppercase tracking-widest mb-3">SAP FinTech</div>
        <h1 className="text-2xl font-bold text-[#3D2B1F] leading-snug mb-2">
          Financial Document Processing
        </h1>
        <p className="text-sm text-[#7A5C44] leading-relaxed">
          Upload any financial document and receive clean, structured data — ready for your SAP system.
        </p>
        <button
          onClick={() => setModalOpen(true)}
          className="mt-6 px-6 py-2.5 rounded-xl text-white text-sm font-semibold transition-opacity hover:opacity-90 shadow-md"
          style={{ background: '#C4922A' }}>
          Get Started →
        </button>
      </div>

      {/* Recent History / Activity Log */}
      <div className="rounded-2xl border border-[#E8DDD0]" style={{ background: '#FFFDF9' }}>
        <div className="px-5 py-4 border-b border-[#E8DDD0] flex justify-between items-center bg-[#F5EFE6]">
          <div className="text-sm font-bold text-[#3D2B1F]">Recent History</div>
          <button 
            onClick={fetchHistory}
            className="text-xs text-[#7A5C44] hover:text-[#C4922A] transition-colors"
          >
            Refresh
          </button>
        </div>
        
        <div className="divide-y divide-[#E8DDD0]">
          {loading ? (
            // Skeleton Loader
            [1, 2, 3].map(i => (
              <div key={i} className="flex items-center justify-between px-5 py-4 animate-pulse">
                <div className="flex items-center gap-3 flex-1">
                  <div className="w-8 h-8 rounded-lg bg-gray-200" />
                  <div className="space-y-1.5 flex-1 max-w-[200px]">
                    <div className="h-3 bg-gray-200 rounded w-full" />
                    <div className="h-2 bg-gray-200 rounded w-2/3" />
                  </div>
                </div>
                <div className="h-3 bg-gray-200 rounded w-16" />
              </div>
            ))
          ) : history.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#7A5C44]">
              No documents yet. Upload one to get started.
            </div>
          ) : (
            history.map(a => {
              const ActionIcon = ICON_MAP[a.icon] || HelpCircle
              return (
                <div key={a.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-[#FAF7F2] transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg border border-amber-100 text-[#C4922A] bg-amber-50 flex items-center justify-center flex-shrink-0">
                      <ActionIcon size={14} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#3D2B1F] flex items-center gap-1.5">
                        <span className="truncate">{a.label}</span>
                        {a.masked && <MaskedIcon />}
                      </div>
                      <div className="text-[10px] text-[#7A5C44] mt-0.5 capitalize">{a.type}</div>
                    </div>
                  </div>
                  <div className="text-[10px] text-[#7A5C44] flex-shrink-0">{getRelativeTime(a.createdAt)}</div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* Styled File Picker Modal */}
      <UploadModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)}
        onUploadSuccess={onUploadSuccess}
      />
      
    </div>
  )
}
