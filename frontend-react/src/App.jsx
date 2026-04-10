import { useState, useEffect } from 'react'
import { LayoutDashboard, FileText, Table2, Download, Cpu, Settings, MessageCircle, X } from 'lucide-react'

import Dashboard      from './pages/Dashboard.jsx'
import ProcessDocument from './pages/ProcessDocument.jsx'
import ParsedResults  from './pages/ParsedResults.jsx'
import JSONOutput     from './pages/JSONOutput.jsx'
import AIPromptEngine from './pages/AIPromptEngine.jsx'
import SAPConfig      from './pages/SAPConfig.jsx'
import ChatAssistant  from './components/ChatAssistant.jsx'

const NAV = [
  { id:'dashboard', label:'Overview',         icon: LayoutDashboard },
  { id:'process',   label:'Analyze Document', icon: FileText        },
  { id:'results',   label:'Extracted Data',   icon: Table2          },
  { id:'json',      label:'Export',           icon: Download        },
  { id:'prompt',    label:'AI Intelligence',  icon: Cpu             },
  { id:'config',    label:'Integrations',     icon: Settings        },
]

function Toast({ message, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 3000); return () => clearTimeout(t) }, [])
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[999] px-5 py-3 rounded-2xl shadow-xl
      text-sm text-white"
      style={{ background:'#3D2B1F' }}>
      {message}
    </div>
  )
}

export default function App() {
  const [page,     setPage]     = useState('dashboard')
  const [chatOpen, setChatOpen] = useState(false)
  const [toast,    setToast]    = useState(null)

  const showToast = msg => setToast(msg)
  const navigate  = id  => setPage(id)

  const CurrentPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard onNavigate={navigate} />
      case 'process':   return <ProcessDocument onNavigate={navigate} />
      case 'results':   return <ParsedResults />
      case 'json':      return <JSONOutput showToast={showToast} />
      case 'prompt':    return <AIPromptEngine />
      case 'config':    return <SAPConfig showToast={showToast} />
      default:          return <Dashboard onNavigate={navigate} />
    }
  }

  return (
    <div className="flex h-screen overflow-hidden" style={{ background:'#FAF7F2', fontFamily:'system-ui,Georgia,serif' }}>

      {/* Sidebar */}
      <aside className="flex-shrink-0 flex flex-col border-r border-[#E8DDD0] w-52"
        style={{ background:'#F5EFE6' }}>

        {/* Brand */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-[#E8DDD0]">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white font-bold text-xs flex-shrink-0"
            style={{ background:'#C4922A' }}>S</div>
          <div className="text-sm font-bold text-[#3D2B1F]">SAP FinTech</div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5">
          {NAV.map(({ id, label, icon: Icon }) => {
            const active = page === id
            return (
              <button key={id} onClick={() => setPage(id)} aria-label={label}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors
                  ${active ? 'text-white' : 'text-[#7A5C44] hover:bg-[#E8DDD0] hover:text-[#3D2B1F]'}`}
                style={active ? { background:'#C4922A' } : {}}>
                <Icon size={16} className="flex-shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            )
          })}
        </nav>
      </aside>

      {/* Main */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">

        {/* Topbar */}
        <header className="flex-shrink-0 flex items-center justify-between px-6 border-b border-[#E8DDD0]"
          style={{ height:'52px', background:'#FFFDF9' }}>
          <span className="text-sm font-semibold text-[#3D2B1F]">
            {NAV.find(n => n.id === page)?.label}
          </span>
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
            style={{ background:'#C4922A' }}>FT</div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto">
          <CurrentPage />
        </main>
      </div>

      {/* Chat button */}
      <button
        onClick={() => setChatOpen(o => !o)}
        aria-label={chatOpen ? 'Close assistant' : 'Open assistant'}
        className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg transition-transform hover:scale-105"
        style={{ background: chatOpen ? '#9D7320' : '#C4922A' }}>
        {chatOpen ? <X size={18} /> : <MessageCircle size={18} />}
      </button>

      <ChatAssistant show={chatOpen} onClose={() => setChatOpen(false)} />

      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </div>
  )
}
