import React from 'react'

export default function Footer(){
  return (
    <footer className="mt-12 py-8 text-center text-sm text-white/60">
      <div className="container mx-auto">
        <div>Made with ❤️ by SkillForge • {new Date().getFullYear()}</div>
      </div>
    </footer>
  )
}
