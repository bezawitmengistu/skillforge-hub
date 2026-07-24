import React, { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import ProjectCard from '../components/ProjectCard'
import SkeletonCard from '../components/SkeletonCard'
import { useToast } from '../contexts/ToastContext'

export default function MyProjects(){
  const { authAxios } = useAuth()
  const { showToast } = useToast()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(false)

  const load = async ()=>{
    setLoading(true)
    try{
      const res = await authAxios.get('/api/projects/my-projects')
      setProjects(res.data.projects)
    }catch(err){
      const msg = err.response?.data?.message || err.message
      showToast(msg, 'error')
    }finally{ setLoading(false) }
  }

  useEffect(() => { load() }, [])

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">My Projects</h2>

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({length:4}).map((_,i)=>(<SkeletonCard key={i}/>))}
        </div>
      )}

      {!loading && projects.length === 0 && (
        <div className="card text-center">
          <div className="text-xl font-bold mb-2">No submissions yet</div>
          <div className="text-white/80">You haven't submitted projects. Click Submit to add your first project.</div>
        </div>
      )}

      {!loading && projects.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {projects.map(p => (
            <ProjectCard key={p._id} project={p} />
          ))}
        </div>
      )}
    </div>
  )
}
