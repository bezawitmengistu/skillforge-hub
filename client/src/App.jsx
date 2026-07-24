import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import SubmitProject from './pages/SubmitProject'
import Gallery from './pages/Gallery'
import MyProjects from './pages/MyProjects'
import Layout from './components/Layout'
import RequireAuth from './components/RequireAuth'

export default function App(){
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/projects" element={<Gallery />} />
        <Route path="/submit" element={<RequireAuth><SubmitProject /></RequireAuth>} />
        <Route path="/my-projects" element={<RequireAuth><MyProjects /></RequireAuth>} />
      </Routes>
    </Layout>
  )
}
