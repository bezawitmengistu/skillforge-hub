import React, { createContext, useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5001'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sf_user')) || null
    } catch (e) {
      return null
    }
  })
  const [token, setToken] = useState(() => localStorage.getItem('sf_token') || null)
  const navigate = useNavigate()

  useEffect(() => {
    if (token) {
      localStorage.setItem('sf_token', token)
    } else {
      localStorage.removeItem('sf_token')
    }
  }, [token])

  useEffect(() => {
    if (user) {
      localStorage.setItem('sf_user', JSON.stringify(user))
    } else {
      localStorage.removeItem('sf_user')
    }
  }, [user])

  const register = async ({ name, email, password }) => {
    const res = await axios.post(`${API_BASE}/api/auth/register`, { name, email, password })
    setToken(res.data.token)
    setUser(res.data.user)
    return res.data
  }

  const login = async ({ email, password }) => {
    const res = await axios.post(`${API_BASE}/api/auth/login`, { email, password })
    setToken(res.data.token)
    setUser(res.data.user)
    return res.data
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    navigate('/login')
  }

  // helper: attach token to responses to keep user state updated
  useEffect(() => {
    if(!token) return
    const id = setInterval(async ()=>{
      try{
        // keep token alive or refresh logic could be here
      }catch(e){ }
    }, 600000)
    return () => clearInterval(id)
  }, [token])

  const authAxios = axios.create({ baseURL: API_BASE })
  // Read token from localStorage at request time so interceptor always uses latest token
  authAxios.interceptors.request.use((config) => {
    try {
      const stored = localStorage.getItem('sf_token')
      if (stored) config.headers.Authorization = `Bearer ${stored}`
    } catch (e) {
      // ignore
    }
    return config
  })

  return (
    <AuthContext.Provider value={{ user, token, register, login, logout, authAxios }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
