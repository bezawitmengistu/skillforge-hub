import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Navbar({ onToggleTheme, theme }) {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  return (
    <header className="fixed top-4 left-0 right-0 z-40">
      <div className="container mx-auto px-4">
        <div className="glass flex items-center justify-between p-3 rounded-3xl glass-border">
          <div className="flex items-center space-x-3">
            <Link to="/" className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-lg flex items-center justify-center text-white font-bold">SF</div>
              <div className="hidden sm:block">
                <div className="text-slate-900 dark:text-white font-bold">SkillForge Hub</div>
                <div className="text-xs text-slate-500 dark:text-white/70">Student projects showcase</div>
              </div>
            </Link>
          </div>

          <nav className="hidden md:flex items-center space-x-6">
            <Link to="/projects" className="text-slate-700 dark:text-white/90 hover:text-slate-900 dark:hover:text-white">Gallery</Link>
            <Link to="/submit" className="text-slate-700 dark:text-white/90 hover:text-slate-900 dark:hover:text-white">Submit</Link>
            <Link to="/" className="text-slate-700 dark:text-white/90 hover:text-slate-900 dark:hover:text-white">About</Link>
          </nav>

          <div className="flex items-center space-x-3">
            <button onClick={onToggleTheme} className="p-2 rounded-full hover:bg-slate-100/40 dark:hover:bg-white/5">
              {theme === 'dark' ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-300" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zM4.221 4.222a1 1 0 011.415 0L6.636 5.22a1 1 0 01-1.415 1.415L4.221 5.636a1 1 0 010-1.414zM2 10a1 1 0 011-1h1a1 1 0 110 2H3a1 1 0 01-1-1zm8 7a1 1 0 011-1v-1a1 1 0 10-2 0v1a1 1 0 011 1zM15.778 15.778a1 1 0 010-1.414l.999-1.0a1 1 0 111.415 1.415l-.999 1.0a1 1 0 01-1.415 0zM17 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1z"/></svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor"><path d="M17.293 13.293A8 8 0 116.707 2.707a8.001 8.001 0 0010.586 10.586z"/></svg>
              )}
            </button>

            {!user && (
              <div className="hidden sm:flex items-center space-x-2">
                <Link to="/login" className="text-sm text-white/90 px-3 py-2 rounded-lg hover:bg-white/5">Login</Link>
                <Link to="/register" className="btn-primary">Register</Link>
              </div>
            )}

            {user && (
              <div className="relative">
                <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-white/5">
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">{user.name?.charAt(0)?.toUpperCase()}</div>
                  <div className="hidden sm:block text-sm dark:text-white">{user.name}</div>
                </button>
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-lg p-2 shadow-lg">
                    <Link to="/my-projects" className="block px-3 py-2 hover:bg-slate-100/40 dark:hover:bg-white/5 rounded dark:text-white">Dashboard</Link>
                    <button onClick={logout} className="w-full text-left px-3 py-2 hover:bg-slate-100/40 dark:hover:bg-white/5 rounded dark:text-white">Logout</button>
                  </div>
                )}
              </div>
            )}

            <button className="md:hidden p-2" onClick={() => setOpen(!open)}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
          </div>
        </div>

        {open && (
          <div className="mt-3 glass p-4 rounded-xl">
            <nav className="flex flex-col space-y-2">
              <Link to="/projects" className="px-3 py-2 rounded hover:bg-white/5">Gallery</Link>
              <Link to="/submit" className="px-3 py-2 rounded hover:bg-white/5">Submit</Link>
              {!user ? (
                <>
                  <Link to="/login" className="px-3 py-2 rounded hover:bg-white/5">Login</Link>
                  <Link to="/register" className="px-3 py-2 rounded btn-primary text-center">Register</Link>
                </>
              ) : (
                <>
                  <Link to="/my-projects" className="px-3 py-2 rounded hover:bg-white/5">Dashboard</Link>
                  <button onClick={logout} className="px-3 py-2 rounded hover:bg-white/5 text-left">Logout</button>
                </>
              )}
            </nav>
          </div>
        )}

      </div>
    </header>
  )
}
