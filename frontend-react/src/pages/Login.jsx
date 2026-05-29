import { useState } from 'react'
import { Lock, Mail, AlertCircle, Loader2 } from 'lucide-react'

export default function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleLogin = async (e) => {
    e.preventDefault()
    if (!email.trim() || !password.trim()) {
      return setError("Please fill in all fields")
    }

    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, remember_me: rememberMe })
      })

      const data = await res.json()
      if (data.success) {
        // Store token and user details
        localStorage.setItem('token', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))
        
        onLoginSuccess(data.user, data.token)
      } else {
        setError(data.error || "Invalid credentials")
      }
    } catch (err) {
      setError("Unable to connect to authentication server.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#FAF7F2]" 
         style={{ background: 'linear-gradient(135deg, #FFFDF9 0%, #FAF7F2 100%)', fontFamily: 'system-ui, Georgia, serif' }}>
      
      <div className="w-full max-w-md bg-[#FFFDF9] border border-[#E8DDD0] rounded-2xl shadow-2xl p-8 space-y-6">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg"
               style={{ background: '#C4922A' }}>S</div>
          <h2 className="text-xl font-bold text-[#3D2B1F]">SAP FinTech</h2>
          <p className="text-xs text-[#7A5C44]">Enterprise PII-Safe Financial Processing Platform</p>
        </div>

        {/* Error notification */}
        {error && (
          <div className="flex items-center gap-2 text-[#B85C4A] bg-[#B85C4A]/10 px-4 py-3 rounded-xl border border-[#B85C4A]/20 text-xs">
            <AlertCircle size={14} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#7A5C44]" htmlFor="email-input">Email Address</label>
            <div className="relative flex items-center">
              <Mail size={16} className="absolute left-3.5 text-[#C4922A]/60" />
              <input 
                id="email-input"
                type="email" 
                placeholder="user@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-[#E8DDD0] text-sm text-[#3D2B1F] bg-[#FAF7F2] placeholder:text-[#C4922A]/30 outline-none focus:border-[#C4922A] transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#7A5C44]" htmlFor="pwd-input">Password</label>
            <div className="relative flex items-center">
              <Lock size={16} className="absolute left-3.5 text-[#C4922A]/60" />
              <input 
                id="pwd-input"
                type="password" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-[#E8DDD0] text-sm text-[#3D2B1F] bg-[#FAF7F2] placeholder:text-[#C4922A]/30 outline-none focus:border-[#C4922A] transition-colors"
              />
            </div>
          </div>

          {/* Remember me & Forgot Password */}
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs text-[#7A5C44] cursor-pointer select-none">
              <input 
                type="checkbox" 
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={loading}
                className="rounded border-[#E8DDD0] text-[#C4922A] focus:ring-[#C4922A] w-4 h-4 cursor-pointer"
              />
              <span>Remember me</span>
            </label>
            <span className="text-xs text-[#C4922A] hover:underline cursor-pointer select-none">Forgot password?</span>
          </div>

          {/* Sign In Button */}
          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3 rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-50"
            style={{ background: '#C4922A' }}
          >
            {loading ? (
              <><Loader2 size={16} className="animate-spin" /> Authenticating...</>
            ) : "Sign In"}
          </button>
        </form>

        <div className="pt-2 text-center text-[10px] text-[#7A5C44]">
          Demo logins:<br />
          Admin: <span className="font-semibold">admin@company.com</span> / password: <span className="font-semibold">admin123</span><br />
          User: <span className="font-semibold">user@company.com</span> / password: <span className="font-semibold">user123</span>
        </div>

      </div>
    </div>
  )
}
