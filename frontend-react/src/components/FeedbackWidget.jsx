import { useState } from 'react'
import { ThumbsUp, ThumbsDown, Send, Check } from 'lucide-react'

export default function FeedbackWidget({ inputReference, onFeedbackSubmitted }) {
  const [rating, setRating] = useState(null) // 'positive' or 'negative'
  const [comment, setComment] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async () => {
    if (!rating) return
    setSubmitting(true)
    setError(null)
    
    try {
      const token = localStorage.getItem('token')
      const headers = { 'Content-Type': 'application/json' }
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }

      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          input_reference: inputReference || 'GENERAL_QUERY',
          rating,
          comment: comment.trim() || null
        })
      })
      
      const data = await res.json()
      if (data.success) {
        setSubmitted(true)
        if (onFeedbackSubmitted) {
          onFeedbackSubmitted()
        }
      } else {
        setError(data.error || "Failed to submit feedback.")
      }
    } catch (err) {
      setError("Connection to server failed.")
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="rounded-xl p-4 border border-[#7A9E7E] flex items-center justify-between text-xs text-[#3D2B1F]"
           style={{ background: 'rgba(122,158,126,0.06)' }}>
        <span className="flex items-center gap-1.5 text-[#4A7A4E] font-medium">
          <Check size={14} /> Thank you! Your feedback helps the AI model learn and improve.
        </span>
      </div>
    )
  }

  return (
    <div className="rounded-xl p-4 border border-[#E8DDD0] bg-[#FFFDF9] space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[#3D2B1F]">Rate this AI analysis:</span>
        <div className="flex gap-2">
          <button 
            onClick={() => setRating('positive')}
            aria-label="Thumbs up"
            className={`p-1.5 rounded-lg border transition-all hover:bg-emerald-50 hover:text-emerald-600
              ${rating === 'positive' 
                ? 'border-emerald-500 bg-emerald-50 text-emerald-600' 
                : 'border-[#E8DDD0] text-[#7A5C44]'}`}
          >
            <ThumbsUp size={14} />
          </button>
          <button 
            onClick={() => setRating('negative')}
            aria-label="Thumbs down"
            className={`p-1.5 rounded-lg border transition-all hover:bg-rose-50 hover:text-rose-600
              ${rating === 'negative' 
                ? 'border-rose-500 bg-rose-50 text-rose-600' 
                : 'border-[#E8DDD0] text-[#7A5C44]'}`}
          >
            <ThumbsDown size={14} />
          </button>
        </div>
      </div>

      {rating && (
        <div className="flex gap-2 animate-fadeIn">
          <input 
            type="text" 
            placeholder="Add an optional comment to help the AI learn..." 
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            disabled={submitting}
            aria-label="Feedback comment"
            className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-[#E8DDD0] text-[#3D2B1F] placeholder:text-[#C4922A]/30 outline-none focus:border-[#C4922A] transition-colors"
            style={{ background: '#FAF7F2' }}
          />
          <button 
            onClick={handleSubmit}
            disabled={submitting}
            aria-label="Submit feedback"
            className="px-3 rounded-lg flex items-center justify-center text-white disabled:opacity-50 transition-opacity"
            style={{ background: '#C4922A' }}
          >
            <Send size={11} />
          </button>
        </div>
      )}

      {error && (
        <div className="text-[10px] text-[#B85C4A] font-medium">{error}</div>
      )}
    </div>
  )
}
