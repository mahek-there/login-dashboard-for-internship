import { useState, useEffect } from 'react'
import { LayoutDashboard, FileText, Table2, Braces, Bot, Settings, MessageCircle, X, Shield } from 'lucide-react'

import Dashboard      from './pages/Dashboard.jsx'
import ProcessDocument from './pages/ProcessDocument.jsx'
import ParsedResults  from './pages/ParsedResults.jsx'
import JSONOutput     from './pages/JSONOutput.jsx'
import AIPromptEngine from './pages/AIPromptEngine.jsx'
import SAPConfig      from './pages/SAPConfig.jsx'
import ChatAssistant  from './components/ChatAssistant.jsx'

// ── Navigation definitions ─────────────────────────────────────
const NAV = [
  { id:'dashboard', label:'Dashboard',        icon: LayoutDashboard },
  { id:'process',   label:'Process Document', icon: FileText         },
  { id:'results',   label:'Parsed Results',   icon: Table2           },
  { id:'json',      label:'JSON Output',      icon: Braces           },
  { id:'prompt',    label:'AI Prompt Engine', icon: Bot              },
  { id:'config',    label:'SAP / ABAP Config',icon: Settings         },
]

// ── Toast component ────────────────────────────────────────────
function Toast({ message, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 3000); return () => clearTimeout(t) }, [])
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[999] px-5 py-3 rounded-2xl shadow-2xl
      text-sm font-medium text-white flex items-center gap-2 animate-bounce-once"
      style={{ background:'#3D2B1F', border:'1px solid rgba(196,146,42,0.4)' }}>
      <span style={{ color:'#C4922A' }}>✦</span> {message}
    </div>
  )
}

export default function App() {
  const [page,      setPage]      = useState('dashboard')
  const [chatOpen,  setChatOpen]  = useState(false)
  const [toast,     setToast]     = useState(null)
  const [collapsed, setCollapsed] = useState(false)

  const showToast = msg => setToast(msg)
  const navigate  = id  => setPage(id)

  const CurrentPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard />
      case 'process':   return <ProcessDocument onNavigate={navigate} />
      case 'results':   return <ParsedResults />
      case 'json':      return <JSONOutput showToast={showToast} />
      case 'prompt':    return <AIPromptEngine showToast={showToast} />
      case 'config':    return <SAPConfig showToast={showToast} />
      default:          return <Dashboard />
    }
  }

  return (
    <div className="flex h-screen overflow-hidden" style={{ background:'#FAF7F2', fontFamily:'system-ui,Georgia,serif' }}>

      {/* ── Sidebar ──────────────────────────────────────────── */}
      <aside className={`flex-shrink-0 flex flex-col border-r border-[#E8DDD0] transition-all duration-200 ${collapsed ? 'w-16' : 'w-60'}`}
        style={{ background:'#F5EFE6' }}>

        {/* Brand */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-[#E8DDD0] flex-shrink-0">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
            style={{ background:'#C4922A' }}>S</div>
          {!collapsed && (
            <div>
              <div className="text-sm font-bold text-[#3D2B1F] leading-tight">SAP FinTech</div>
              <div className="text-[10px] text-[#7A5C44]">AI Processor</div>
            </div>
          )}
          <button onClick={() => setCollapsed(c => !c)} className="ml-auto p-1 rounded-lg hover:bg-[#E8DDD0] transition-colors"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            <div className="w-4 h-3 flex flex-col gap-1">
              <div className="h-0.5 bg-[#7A5C44] rounded" />
              <div className="h-0.5 bg-[#7A5C44] rounded" />
            </div>
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          {NAV.map(({ id, label, icon: Icon }) => {
            const active = page === id
            return (
              <button key={id} onClick={() => setPage(id)} aria-label={label}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all
                  ${active
                    ? 'text-white shadow-sm'
                    : 'text-[#7A5C44] hover:bg-[#E8DDD0] hover:text-[#3D2B1F]'}`}
                style={active ? { background:'#C4922A' } : {}}>
                <Icon size={17} className="flex-shrink-0" />
                {!collapsed && <span className="font-medium truncate">{label}</span>}
              </button>
            )
          })}
        </nav>

        {/* Privacy badge */}
        {!collapsed && (
          <div className="m-3 p-3 rounded-xl border border-[#E8DDD0] text-center" style={{ background:'rgba(122,158,126,0.1)' }}>
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <Shield size={12} className="text-[#4A7A4E]" />
              <span className="text-[10px] font-bold text-[#4A7A4E]">Zero PII to AI</span>
            </div>
            <div className="text-[10px] text-[#7A5C44] leading-tight">
              All PII stripped locally before Gemini call
            </div>
          </div>
        )}
      </aside>

      {/* ── Main area ────────────────────────────────────────── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">

        {/* Topbar */}
        <header className="flex-shrink-0 flex items-center justify-between px-5 border-b border-[#E8DDD0]"
          style={{ height:'56px', background:'#FFFDF9' }}>
          <h1 className="text-sm font-semibold text-[#3D2B1F] truncate">
            {NAV.find(n => n.id === page)?.label || 'Dashboard'}
          </h1>

          {/* Engine status pill */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#E8DDD0]"
            style={{ background:'#F5EFE6' }}>
            <span className="w-2 h-2 rounded-full bg-[#7A9E7E] animate-pulse" />
            <span className="text-xs font-medium text-[#4A7A4E]">Engine Ready</span>
            <span className="text-xs text-[#7A5C44]">· MOCK</span>
          </div>

          {/* Avatar */}
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
            style={{ background:'#C4922A' }}>FT</div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <CurrentPage />
        </main>
      </div>

      {/* ── Floating chat button ──────────────────────────────── */}
      <button
        onClick={() => setChatOpen(o => !o)}
        aria-label={chatOpen ? 'Close AI Assistant' : 'Open AI Assistant'}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center text-white shadow-xl transition-transform hover:scale-105 active:scale-95"
        style={{ background: chatOpen ? '#9D7320' : '#C4922A' }}>
        {chatOpen ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      {/* ── Chat drawer ──────────────────────────────────────── */}
      <ChatAssistant show={chatOpen} onClose={() => setChatOpen(false)} />

      {/* ── Toast ────────────────────────────────────────────── */}
      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </div>
  )
}
