import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'

export default function Login(){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const auth = useAuth()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try{
      await auth.login({ email, password })
      navigate('/')
      showToast('Logged in successfully', 'info')
    }catch(err){
      const msg = err.response?.data?.message || err.message
      setError(msg)
      showToast(msg, 'error')
    }finally{ setLoading(false) }
  }

  return (
    <div className="max-w-md mx-auto card fade-in">
      <h2 className="text-2xl font-bold mb-2">Welcome back</h2>
      <p className="text-sm text-white/80 mb-4">Log in to submit projects and manage your dashboard.</p>

      <div className="space-y-3">
        <div className="flex gap-3">
            <button disabled className="flex-1 bg-white/6 px-3 py-2 rounded-lg opacity-60 cursor-not-allowed">Sign in with Google</button>
            <button disabled className="flex-1 bg-white/6 px-3 py-2 rounded-lg opacity-60 cursor-not-allowed">Sign in with GitHub</button>
        </div>

        <div className="text-center text-sm text-white/60">or continue with email</div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium">Email</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required className="mt-1 block w-full rounded-lg px-3 py-2 bg-white/50 border border-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900" />
          </div>

          <div>
            <label className="block text-sm font-medium">Password</label>
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required className="mt-1 block w-full rounded-lg px-3 py-2 bg-white/50 border border-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900" />
          </div>

          {error && <div className="text-red-400">{error}</div>}

          <div>
            <button disabled={loading} className="btn-primary w-full">
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </div>
        </form>

        <div className="text-center text-sm text-white/70">Don't have an account? <Link to="/register" className="text-sky-300">Register</Link></div>
      </div>
    </div>
  )
}
