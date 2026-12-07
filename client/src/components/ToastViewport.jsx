import { useEffect, useRef, useState } from 'react'

const ToastViewport = () => {
  const [message, setMessage] = useState('')
  const timerRef = useRef(null)

  useEffect(() => {
    const pendingMessage = sessionStorage.getItem('pendingAppToast')
    if (pendingMessage) {
      sessionStorage.removeItem('pendingAppToast')
      setMessage(pendingMessage)
      timerRef.current = window.setTimeout(() => setMessage(''), 3500)
    }

    const showToast = (event) => {
      setMessage(event.detail?.message || '')
      window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => setMessage(''), 3500)
    }

    window.addEventListener('app-toast', showToast)
    return () => {
      window.removeEventListener('app-toast', showToast)
      window.clearTimeout(timerRef.current)
    }
  }, [])

  if (!message) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 top-5 z-[70] flex justify-center px-4">
      <div
        role="status"
        aria-live="polite"
        className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-lg"
      >
        {message}
      </div>
    </div>
  )
}

export default ToastViewport
