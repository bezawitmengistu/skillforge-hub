import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'

export default function SubmitProject() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Web App')
  const [studentName, setStudentName] = useState('')
  const [githubLink, setGithubLink] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})

  const { authAxios } = useAuth()
  const { showToast } = useToast()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)
    setFieldErrors({})
    // client-side validation
    const errors = {}
    if (!title || title.trim().length < 3) errors.title = 'Title is required (min 3 chars)'
    if (!category) errors.category = 'Category is required'
    if (!githubLink || !/^https:\/\/(github\.com|www\.github\.com)\/.+/i.test(githubLink)) errors.githubLink = 'Enter a valid GitHub URL (https://github.com/...)'
    if (Object.keys(errors).length) {
      setFieldErrors(errors)
      setLoading(false)
      return
    }
    try {
      const res = await authAxios.post('/api/projects', { title, description, category, studentName, githubLink, imageUrl })
      showToast('Project submitted successfully', 'info')
      setTitle('')
      setDescription('')
      setStudentName('')
      setGithubLink('')
      setImageUrl('')
      // notify other parts of the app to refresh counts/listings
      try{ window.dispatchEvent(new Event('projects:updated')) }catch(e){ /* ignore */ }
    } catch (err) {
      const msg = err.response?.data?.message || err.message
      showToast(msg, 'error')
      setMessage(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto card">
      <h2 className="text-2xl font-bold mb-4">Submit Project</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required className="mt-1 block form-input" />
          {fieldErrors.title && <div className="text-red-400 text-sm mt-1">{fieldErrors.title}</div>}
        </div>

        <div>
          <label className="block text-sm font-medium">Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} required className="mt-1 block form-input" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1 block form-input">
              <option>Web App</option>
              <option>Mobile App</option>
              <option>AI/ML</option>
              <option>Game</option>
              <option>IoT</option>
            </select>
              {fieldErrors.category && <div className="text-red-400 text-sm mt-1">{fieldErrors.category}</div>}
          </div>

          <div>
            <label className="block text-sm font-medium">Student Name</label>
            <input value={studentName} onChange={(e) => setStudentName(e.target.value)} required className="mt-1 block form-input" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium">GitHub Link</label>
            <input value={githubLink} onChange={(e) => setGithubLink(e.target.value)} required className="mt-1 block form-input" />
            {fieldErrors.githubLink && <div className="text-red-400 text-sm mt-1">{fieldErrors.githubLink}</div>}
        </div>

        <div>
          <label className="block text-sm font-medium">Image URL (optional)</label>
          <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." className="mt-1 block form-input" />
          {imageUrl && (
            <div className="mt-3">
              <div className="text-sm text-slate-500 dark:text-white/80 mb-2">Preview</div>
              <div className="w-full h-48 rounded-lg overflow-hidden bg-white/6 dark:bg-slate-800 flex items-center justify-center">
                <img src={imageUrl} alt="preview" className="object-cover w-full h-full" onError={(e) => e.currentTarget.style.display='none'} />
              </div>
            </div>
          )}
        </div>

        {message && <div className="text-green-400">{message}</div>}

        <div>
          <button disabled={loading} className="btn-primary w-full flex items-center justify-center gap-3">
            {loading ? <><span>Submitting...</span><span><Spinner size={4} /></span></> : 'Submit Project'}
          </button>
        </div>
      </form>
    </div>
  )
}
