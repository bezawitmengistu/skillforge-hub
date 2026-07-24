import React from 'react'

export default function Spinner({ size = 6 }){
  const px = size * 4
  const style = { width: px + 'px', height: px + 'px', borderWidth: '3px', borderStyle: 'solid', borderColor: 'rgba(255,255,255,0.2)', borderTopColor: 'white', borderRadius: '50%' }
  return (
    <div style={style} className="animate-spin" />
  )
}
