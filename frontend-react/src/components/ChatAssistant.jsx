import { useState, useEffect, useRef } from 'react'
import { MessageCircle, X, Send, Bot, User } from 'lucide-react'

const INITIAL_MSG = {
  role: 'assistant',
  text: "Hello! I'm your SAP FinTech AI Assistant 🔒\n\nI can help you understand processed documents, parsed TDS/TCS data, and SAP integration. **All queries are PII-safe** — please avoid sharing real personal data.\n\nWhat would you like to know?"
}

export default function ChatAssistant({ show, onClose }) {
  const [messages, setMessages] = useState([INITIAL_MSG])
  const [input, setInput]       = useState('')
  const [loading, setLoading]   = useState(false)
  const bottomRef               = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, loading])

  const send = async () => {
    const text = input.trim()
    if (!text || loading) return
    setInput('')
    setMessages(m => [...m, { role: 'user', text }])
    setLoading(true)

    try {
      // Call Flask backend /api/chat — PII is stripped server-side before Gemini call
      const res  = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      })
      const data = await res.json()
      const reply = data.response || "I received your message but got an unexpected response. Please try again."
      setMessages(m => [...m, { role: 'assistant', text: reply }])
    } catch {
      setMessages(m => [...m, {
        role: 'assistant',
        text: "⚠️ Could not reach the backend. Make sure the Flask server is running on port 5000.\n\nRun: `python backend/app.py`"
      }])
    }
    setLoading(false)
  }

  if (!show) return null

  return (
    <div className="fixed bottom-24 right-6 z-50 w-96 rounded-2xl overflow-hidden shadow-2xl border border-[#E8DDD0] flex flex-col"
      style={{ height: '520px', background: '#FFFDF9' }}>

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#E8DDD0]"
        style={{ background: '#F5EFE6' }}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
            style={{ background: '#C4922A' }}>S</div>
          <div>
            <div className="text-sm font-semibold text-[#3D2B1F]">AI Assistant</div>
            <div className="text-xs text-[#7A5C44]">Powered by Gemini · PII-Safe</div>
          </div>
        </div>
        <button onClick={onClose} aria-label="Close chat"
          className="p-1 rounded-lg hover:bg-[#E8DDD0] text-[#7A5C44] transition-colors">
          <X size={18} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-2 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-white ${m.role === 'assistant' ? 'bg-[#C4922A]' : 'bg-[#7A5C44]'}`}>
              {m.role === 'assistant' ? <Bot size={14} /> : <User size={14} />}
            </div>
            <div className={`max-w-[80%] px-3 py-2 rounded-xl text-sm leading-relaxed whitespace-pre-line
              ${m.role === 'assistant'
                ? 'bg-[#F5EFE6] text-[#3D2B1F] rounded-tl-sm'
                : 'text-white rounded-tr-sm'}`}
              style={m.role === 'user' ? { background: '#C4922A' } : {}}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-2">
            <div className="w-7 h-7 rounded-full bg-[#C4922A] flex items-center justify-center flex-shrink-0 text-white">
              <Bot size={14} />
            </div>
            <div className="px-4 py-3 rounded-xl bg-[#F5EFE6] rounded-tl-sm">
              <div className="flex gap-1">
                {[0,1,2].map(i => (
                  <span key={i} className="w-2 h-2 rounded-full bg-[#C4922A] animate-bounce"
                    style={{ animationDelay: `${i*0.15}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-[#E8DDD0] flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder="Ask about your documents…"
          aria-label="Chat message input"
          className="flex-1 px-3 py-2 text-sm rounded-xl border border-[#E8DDD0] bg-[#FAF7F2] text-[#3D2B1F] placeholder:text-[#7A5C44] outline-none focus:border-[#C4922A] transition-colors"
        />
        <button onClick={send} disabled={loading || !input.trim()}
          aria-label="Send message"
          className="w-9 h-9 rounded-xl flex items-center justify-center text-white disabled:opacity-50 transition-opacity"
          style={{ background: '#C4922A' }}>
          <Send size={16} />
        </button>
      </div>
    </div>
  )
}
