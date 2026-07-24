import React, { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5001'

function AnimatedNumber({ value }){
  const [v, setV] = useState(0)
  useEffect(() =>{
    let raf
    const start = performance.now()
    const dur = 800
    function step(ts){
      const t = Math.min(1, (ts - start) / dur)
      setV(Math.floor(t * value))
      if(t < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  },[value])
  return <span className="text-3xl font-extrabold">{v}</span>
}

export default function Home(){
  const [counts, setCounts] = useState({ total: 0, students: 0, categories: 0 })

  const loadCounts = useCallback(async () => {
    try{
      const resp = await fetch(`${API_BASE}/api/projects`)
      const json = await resp.json()
      const projects = json.projects || []
      const total = projects.length
      const students = new Set(projects.map(p => (p.studentName || '').trim())).size
      const categories = new Set(projects.map(p => (p.category || '').trim())).size
      setCounts({ total, students, categories })
    }catch(err){
      console.error('Failed loading project counts', err)
    }
  }, [])

  useEffect(() => { loadCounts() }, [loadCounts])

  useEffect(() => {
    function handler(){ loadCounts() }
    window.addEventListener('projects:updated', handler)
    return () => window.removeEventListener('projects:updated', handler)
  }, [loadCounts])

  // Poll as a fallback so counts update when other clients add projects
  useEffect(() => {
    const id = setInterval(() => loadCounts(), 30000)
    return () => clearInterval(id)
  }, [loadCounts])

  return (
    <div className="space-y-8">
      <section className="card fade-in">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">Showcase student projects.<br/>Build your career — Share your work.</h1>
            <p className="mt-4 text-lg text-white/80">SkillForge Hub is a curated portfolio platform where students submit projects, get feedback, and showcase their best work to employers.</p>
            <div className="mt-6 flex items-center space-x-3">
              <Link to="/projects" className="btn-primary">Browse Projects</Link>
              <Link to="/submit" className="btn-ghost">Submit Project</Link>
            </div>
          </div>
          <div className="p-6">
            <div className="bg-gradient-to-br from-sky-500 to-violet-600 rounded-2xl p-6 text-white shadow-xl">
              <div className="text-sm uppercase text-white/90">Featured</div>
              <div className="mt-3 text-2xl font-bold">Student Showcase</div>
              <p className="mt-2 text-white/90">Explore recent projects in web, AI, and mobile.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card text-center">
          <div className="text-slate-500">Total Projects</div>
          <AnimatedNumber value={counts.total} />
        </div>
        <div className="card text-center">
          <div className="text-slate-500">Students</div>
          <AnimatedNumber value={counts.students} />
        </div>
        <div className="card text-center">
          <div className="text-slate-500">Categories</div>
          <AnimatedNumber value={counts.categories} />
        </div>
      </section>

      <section className="card">
        <h2 className="text-2xl font-bold mb-4">How it works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4">
            <h3 className="font-semibold">Submit</h3>
            <p className="text-sm text-white/80">Create a project listing with description and links.</p>
          </div>
          <div className="p-4">
            <h3 className="font-semibold">Share</h3>
            <p className="text-sm text-white/80">Share your portfolio with recruiters and peers.</p>
          </div>
          <div className="p-4">
            <h3 className="font-semibold">Discover</h3>
            <p className="text-sm text-white/80">Browse projects and find inspiration.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
