import { EyeOff, Lock } from 'lucide-react'

export default function MaskedIcon() {
  return (
    <div className="relative group flex items-center justify-center w-7 h-7 bg-amber-50 rounded-lg border border-amber-200 text-amber-600 cursor-help"
         aria-label="This document contains masked/redacted content.">
      <EyeOff size={13} className="mr-0.5" />
      <Lock size={8} className="absolute bottom-1 right-1 bg-amber-50 rounded-full" />
      
      {/* Dynamic Styled Tooltip */}
      <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 z-10 scale-0 transition-all rounded bg-gray-900 px-2 py-1 text-[10px] text-white group-hover:scale-100 whitespace-nowrap shadow-lg">
        This document contains masked/redacted content.
      </span>
    </div>
  )
}
