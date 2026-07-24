import React, { createContext, useCallback, useContext, useState } from 'react'

const ToastContext = createContext()

export default function ToastProvider({ children }){
  const [toasts, setToasts] = useState([])

  const showToast = useCallback((message, type = 'info', timeout = 3500) => {
    const id = Date.now().toString()
    setToasts((t) => [...t, { id, message, type }])
    setTimeout(() => setToasts((t) => t.filter(x => x.id !== id)), timeout)
  }, [])

  const remove = (id) => setToasts((t) => t.filter(x => x.id !== id))

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed right-4 bottom-6 z-50 flex flex-col space-y-2">
        {toasts.map(t => (
          <div key={t.id} className={`px-4 py-3 rounded-lg shadow-lg glass ${t.type === 'error' ? 'border border-red-400/20' : ''}`}>
            <div className="font-medium">{t.message}</div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
