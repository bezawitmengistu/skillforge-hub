import React from 'react'

export default function ProjectCard({ project }){
  return (
    <div className="card card-interactive overflow-hidden">
      <div className="relative h-44 bg-gradient-to-br from-indigo-600 to-violet-600 flex items-end p-4">
        <div className="absolute top-3 left-3 badge">{project.category || 'Project'}</div>
        <div className="text-white font-bold text-lg drop-shadow">{project.title}</div>
      </div>
      <div className="p-4">
        <p className="text-sm text-slate-700 dark:text-slate-200 h-14 overflow-hidden">{project.description}</p>
        <div className="mt-4 flex items-center justify-between">
          <a href={project.githubLink} className="text-sm text-indigo-600 font-medium">View Code</a>
          <div className="text-xs text-slate-500 dark:text-slate-300">{new Date(project.createdAt).toLocaleDateString()}</div>
        </div>
      </div>
    </div>
  )
}
