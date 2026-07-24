import React, { useEffect, useState } from 'react'
import axios from 'axios'
import ProjectCard from '../components/ProjectCard'
import SkeletonCard from '../components/SkeletonCard'
import { useToast } from '../contexts/ToastContext'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5001'

const CATEGORIES = ['All', 'Web App', 'Mobile App', 'AI/ML', 'Game', 'IoT']

export default function Gallery(){
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(false)
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('All')
  const [layout, setLayout] = useState('grid')
  const { showToast } = useToast()

  const load = async () => {
    setLoading(true)
    try{
      const params = []
      if(category && category !== 'All') params.push(`category=${encodeURIComponent(category)}`)
      if(q) params.push(`q=${encodeURIComponent(q)}`)
      const url = `${API_BASE}/api/projects${params.length ? '?' + params.join('&') : ''}`
      const res = await axios.get(url)
      setProjects(res.data.projects)
    }catch(err){
      console.error(err)
      showToast(err.response?.data?.message || err.message, 'error')
    }finally{ setLoading(false) }
  }

  useEffect(() => { load() }, [])

  // auto load when category changes
  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category])

  // debounce search input
  useEffect(() => {
    const t = setTimeout(() => { if (q.length >= 2 || q.length === 0) load() }, 400)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q])

  return (
    <div className="space-y-6">
      <div className="card flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex-1">
          <h2 className="text-xl font-bold">Project Gallery</h2>
          <p className="text-sm text-white/80">Discover student projects across categories.</p>
        </div>

        <div className="flex items-center space-x-3">
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search projects..." className="form-input" />
          <select value={category} onChange={e => setCategory(e.target.value)} className="form-input">
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <button onClick={load} className="btn-primary">Search</button>
          <div className="flex items-center space-x-2">
            <button onClick={() => setLayout('grid')} className={`px-3 py-2 rounded ${layout==='grid'?'bg-slate-100':''}`}>Grid</button>
            <button onClick={() => setLayout('list')} className={`px-3 py-2 rounded ${layout==='list'?'bg-slate-100':''}`}>List</button>
          </div>
        </div>
      </div>

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({length:6}).map((_,i)=> <SkeletonCard key={i} />)}
        </div>
      )}

      {!loading && projects.length === 0 && (
        <div className="card text-center">
          <div className="text-2xl font-bold mb-2">No projects found</div>
          <div className="text-white/80">Be the first to submit a project — click Submit Project to add yours.</div>
        </div>
      )}

      {!loading && projects.length > 0 && (
        <div className={layout === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6' : 'space-y-4'}>
          {projects.map(p => (
            <div key={p._id} className="fade-in">
              <ProjectCard project={p} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
