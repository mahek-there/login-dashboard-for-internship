import { useState, useEffect, useRef } from 'react'
import { X, Send } from 'lucide-react'

const INITIAL_MSG = {
  role: 'assistant',
  text: "Hi! I can help you understand your documents and extracted data. What would you like to know?"
}

export default function ChatAssistant({ show, onClose }) {
  const [messages, setMessages] = useState([INITIAL_MSG])
  const [input,    setInput]    = useState('')
  const [loading,  setLoading]  = useState(false)
  const bottomRef               = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, loading])

  const send = async () => {
    const text = input.trim()
    if (!text || loading) return
    setInput('')
    setMessages(m => [...m, { role: 'user', text }])
    setLoading(true)

    try {
      const res  = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      })
      const data = await res.json()
      setMessages(m => [...m, { role: 'assistant', text: data.response || "I didn't catch that. Please try again." }])
    } catch {
      setMessages(m => [...m, { role: 'assistant', text: "I'm having trouble connecting. Please try again shortly." }])
    }
    setLoading(false)
  }

  if (!show) return null

  return (
    <div className="fixed bottom-24 right-6 z-50 w-80 rounded-2xl overflow-hidden shadow-2xl border border-[#E8DDD0] flex flex-col"
      style={{ height:'460px', background:'#FFFDF9' }}>

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#E8DDD0]"
        style={{ background:'#F5EFE6' }}>
        <div className="text-sm font-semibold text-[#3D2B1F]">Assistant</div>
        <button onClick={onClose} aria-label="Close"
          className="p-1 rounded-lg hover:bg-[#E8DDD0] text-[#7A5C44] transition-colors">
          <X size={16} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] px-3 py-2 rounded-xl text-sm leading-relaxed whitespace-pre-line
              ${m.role === 'assistant'
                ? 'bg-[#F5EFE6] text-[#3D2B1F]'
                : 'text-white'}`}
              style={m.role === 'user' ? { background:'#C4922A' } : {}}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-1.5 px-3 py-2 w-fit rounded-xl bg-[#F5EFE6]">
            {[0,1,2].map(i => (
              <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#C4922A] animate-bounce"
                style={{ animationDelay:`${i*0.15}s` }} />
            ))}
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
          placeholder="Ask a question…"
          aria-label="Message"
          className="flex-1 px-3 py-2 text-sm rounded-xl border border-[#E8DDD0] text-[#3D2B1F] placeholder:text-[#C4922A]/30 outline-none focus:border-[#C4922A] transition-colors"
          style={{ background:'#FAF7F2' }}
        />
        <button onClick={send} disabled={loading || !input.trim()} aria-label="Send"
          className="w-9 h-9 rounded-xl flex items-center justify-center text-white disabled:opacity-40 transition-opacity"
          style={{ background:'#C4922A' }}>
          <Send size={14} />
        </button>
      </div>
    </div>
  )
}
