import React, { useEffect, useState } from 'react'
import Navbar from './Navbar'
import Footer from './Footer'
import ToastProvider from '../contexts/ToastContext'

export default function Layout({ children }){
  const [theme, setTheme] = useState(() => localStorage.getItem('sf_theme') || 'dark')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('sf_theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme((t) => t === 'dark' ? 'light' : 'dark')

  return (
    <ToastProvider>
      <div className="min-h-screen">
        <Navbar onToggleTheme={toggleTheme} theme={theme} />
        <main className="container mx-auto pt-24 px-4">
          {children}
        </main>
        <Footer />
      </div>
    </ToastProvider>
  )
}
