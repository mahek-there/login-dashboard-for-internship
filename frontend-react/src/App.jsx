import { useState, useEffect } from 'react'
import { LayoutDashboard, Table2, Download, Settings, MessageCircle, X, Shield, Activity, LogOut, ChevronDown } from 'lucide-react'

import Dashboard      from './pages/Dashboard.jsx'
import ProcessDocument from './pages/ProcessDocument.jsx'
import ParsedResults  from './pages/ParsedResults.jsx'
import JSONOutput     from './pages/JSONOutput.jsx'
import SAPConfig      from './pages/SAPConfig.jsx'
import ChatAssistant  from './components/ChatAssistant.jsx'
import Login          from './pages/Login.jsx'
import AdminPanel     from './pages/AdminPanel.jsx'
import ControlPanel   from './pages/ControlPanel.jsx'

const NAV = [
  { id:'dashboard', label:'Overview',         icon: LayoutDashboard },
  { id:'results',   label:'Extracted Data',   icon: Table2          },
  { id:'json',      label:'Export',           icon: Download        },
  { id:'config',    label:'Integrations',     icon: Settings        },
]

function Toast({ message, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 3000); return () => clearTimeout(t) }, [])
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[999] px-5 py-3 rounded-2xl shadow-xl
      text-sm text-white animate-slideUp"
      style={{ background:'#3D2B1F' }}>
      {message}
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState(() => {
    const u = localStorage.getItem('user')
    return u ? JSON.parse(u) : null
  })
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [activeDoc, setActiveDoc] = useState(null)
  
  const [page,     setPage]     = useState(() => {
    const path = window.location.pathname
    if (!localStorage.getItem('token')) return 'login'
    if (path === '/login') return 'login'
    if (path === '/admin') return 'admin'
    if (path === '/control-panel') return 'control-panel'
    if (path === '/process') return 'process'
    if (path === '/results') return 'results'
    if (path === '/json') return 'json'
    if (path === '/config') return 'config'
    return 'dashboard'
  })
  
  const [chatOpen, setChatOpen] = useState(false)
  const [toast,    setToast]    = useState(null)

  const showToast = msg => setToast(msg)
  
  const navigate = (id) => {
    if (!localStorage.getItem('token') && id !== 'login') {
      id = 'login'
    }
    setPage(id)
    let url = '/'
    if (id === 'login') url = '/login'
    else if (id === 'admin') url = '/admin'
    else if (id === 'control-panel') url = '/control-panel'
    else if (id === 'process') url = '/process'
    else if (id === 'results') url = '/results'
    else if (id === 'json') url = '/json'
    else if (id === 'config') url = '/config'
    window.history.pushState(null, '', url)
  }

  // Listen to back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname
      const hasToken = !!localStorage.getItem('token')
      if (!hasToken) {
        setPage('login')
      } else if (path === '/login') setPage('login')
      else if (path === '/admin') setPage('admin')
      else if (path === '/control-panel') setPage('control-panel')
      else if (path === '/process') setPage('process')
      else if (path === '/results') setPage('results')
      else if (path === '/json') setPage('json')
      else if (path === '/config') setPage('config')
      else setPage('dashboard')
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [token])

  const handleLoginSuccess = (usr, tok) => {
    setUser(usr)
    setToken(tok)
    navigate('dashboard')
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setToken(null)
    setActiveDoc(null)
    navigate('login')
  }

  if (page === 'login') {
    return <Login onLoginSuccess={handleLoginSuccess} />
  }

  const CurrentPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard onNavigate={navigate} onUploadSuccess={doc => { setActiveDoc(doc); navigate('process') }} />
      case 'process':   return <ProcessDocument activeDoc={activeDoc} onNavigate={navigate} onOpenUploadModal={() => navigate('dashboard')} />
      case 'results':   return <ParsedResults activeDoc={activeDoc} />
      case 'json':      return <JSONOutput activeDoc={activeDoc} showToast={showToast} />
      case 'admin':     return <AdminPanel />
      case 'control-panel': return <ControlPanel />
      case 'config':    return <SAPConfig showToast={showToast} />
      default:          return <Dashboard onNavigate={navigate} onUploadSuccess={doc => { setActiveDoc(doc); navigate('process') }} />
    }
  }

  const currentPageLabel = () => {
    if (page === 'admin') return 'Admin Panel'
    if (page === 'control-panel') return 'Control Panel'
    if (page === 'process') return 'Analysis View'
    return NAV.find(n => n.id === page)?.label || 'Overview'
  }

  return (
    <div className="flex h-screen overflow-hidden animate-fadeIn" style={{ background:'#FAF7F2', fontFamily:'system-ui,Georgia,serif' }}>

      {/* Sidebar */}
      <aside className="flex-shrink-0 flex flex-col border-r border-[#E8DDD0] w-52 bg-[#F5EFE6]">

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
              <button key={id} onClick={() => navigate(id)} aria-label={label}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors
                  ${active ? 'text-white' : 'text-[#7A5C44] hover:bg-[#E8DDD0] hover:text-[#3D2B1F]'}`}
                style={active ? { background:'#C4922A' } : {}}>
                <Icon size={16} className="flex-shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            )
          })}

          {/* Admin Control Panel (Task 9, isolated route) */}
          {user && user.role === 'admin' && (
            <>
              <div className="border-t border-[#E8DDD0] my-4 mx-2" />
              <button 
                onClick={() => navigate('control-panel')}
                aria-label="Control Panel"
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors group relative
                  ${page === 'control-panel' ? 'text-white font-semibold' : 'text-[#7A5C44] hover:bg-[#E8DDD0] hover:text-[#3D2B1F]'}`}
                style={page === 'control-panel' ? { background:'#C4922A' } : {}}
              >
                <Activity size={16} className="flex-shrink-0" />
                <span className="truncate">Control Panel</span>
                <span className="pointer-events-none absolute left-full ml-2 top-1/2 -translate-y-1/2 z-50 scale-0 transition-all rounded bg-gray-900 px-2 py-1 text-[10px] text-white group-hover:scale-100 whitespace-nowrap shadow-lg">
                  Control Panel
                </span>
              </button>
            </>
          )}
        </nav>
      </aside>

      {/* Main */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">

        {/* Topbar */}
        <header className="flex-shrink-0 flex items-center justify-between px-6 border-b border-[#E8DDD0]"
          style={{ height:'52px', background:'#FFFDF9' }}>
          <span className="text-sm font-bold text-[#3D2B1F]">
            {currentPageLabel()}
          </span>
          
          {/* User profile dropdown (Task 8) */}
          {user && (
            <div className="relative group">
              <button className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#E8DDD0] bg-[#FAF7F2] hover:bg-[#E8DDD0] transition-colors text-xs font-semibold text-[#3D2B1F]">
                <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[9px] font-bold"
                  style={{ background:'#C4922A' }}>
                  {user.name.substring(0, 2).toUpperCase()}
                </div>
                <span>{user.name}</span>
                <ChevronDown size={12} className="text-[#7A5C44]" />
              </button>
              
              <div className="absolute right-0 top-full mt-1.5 w-48 rounded-xl border border-[#E8DDD0] bg-[#FFFDF9] shadow-xl py-2 hidden group-hover:block z-50 animate-fadeIn">
                <div className="px-4 py-2 border-b border-[#E8DDD0] text-left">
                  <div className="text-xs font-bold text-[#3D2B1F] truncate">{user.name}</div>
                  <div className="text-[10px] text-[#7A5C44] truncate">{user.email}</div>
                  <span className="inline-block text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-700 mt-1.5">
                    {user.role}
                  </span>
                </div>
                {user.role === 'admin' && (
                  <>
                    <button onClick={() => navigate('admin')} className="w-full text-left px-4 py-2 text-xs text-[#3D2B1F] hover:bg-[#FAF7F2] transition-colors font-medium">
                      Admin Panel
                    </button>
                    <button onClick={() => navigate('control-panel')} className="w-full text-left px-4 py-2 text-xs text-[#3D2B1F] hover:bg-[#FAF7F2] transition-colors font-medium">
                      Control Panel
                    </button>
                  </>
                )}
                <button 
                  onClick={handleLogout} 
                  className="w-full text-left px-4 py-2 text-xs text-[#B85C4A] hover:bg-rose-50 transition-colors font-semibold flex items-center gap-1.5"
                >
                  <LogOut size={12} /> Sign Out
                </button>
              </div>
            </div>
          )}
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
