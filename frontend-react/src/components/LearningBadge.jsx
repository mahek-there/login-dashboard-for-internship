import { Sparkles } from 'lucide-react'

export default function LearningBadge() {
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-amber-200 text-[10px] font-semibold uppercase tracking-wider text-amber-700 bg-amber-50 select-none animate-pulse">
      <Sparkles size={10} className="text-amber-500" />
      <span>Learning from your feedback</span>
    </div>
  )
}
