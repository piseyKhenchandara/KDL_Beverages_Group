import { useState } from 'react'
import { Shield, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (login(email, password)) {
      window.location.reload()
    } else {
      setError('Invalid email or password')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto mb-3">
            <Shield className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-xl font-bold text-gray-900">ផ្សារខ្មែរ <span className="text-base font-medium text-gray-500">Phsar Khmer</span></h1>
          <p className="text-sm text-slate-500 mt-1">Sign in to your account</p>
        </div>

        <form onSubmit={handleLogin} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          {error && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-50 border border-red-200">
              <AlertCircle className="w-4 h-4 text-red-500" />
              <span className="text-xs text-red-600">{error}</span>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@kdl.com"
              className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-200"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-200"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full px-4 py-2.5 rounded-lg bg-slate-800 text-sm font-semibold text-white hover:bg-slate-700 transition-colors"
          >
            Sign In
          </button>
        </form>

        <div className="mt-4 p-3 bg-white rounded-lg border border-slate-200">
          <p className="text-[10px] text-slate-400 uppercase font-semibold mb-2">Demo Accounts</p>
          <div className="space-y-1 text-[11px] text-slate-500">
            <p><span className="font-medium">Super Admin:</span> super@kdl.com / super123</p>
            <p><span className="font-medium">Sales Admin:</span> sales@kdl.com / sales123</p>
            <p><span className="font-medium">Stock Admin:</span> stock@kdl.com / stock123</p>
          </div>
        </div>
      </div>
    </div>
  )
}
