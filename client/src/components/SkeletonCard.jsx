import React from 'react'

export default function SkeletonCard(){
  return (
    <div className="bg-white/3 rounded-2xl p-4 animate-pulse">
      <div className="h-36 bg-white/6 rounded-md mb-4"></div>
      <div className="h-4 bg-white/6 rounded w-3/4 mb-2"></div>
      <div className="h-3 bg-white/6 rounded w-1/2"></div>
    </div>
  )
}
