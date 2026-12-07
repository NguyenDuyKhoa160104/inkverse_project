import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'

const LogoutButton = ({ logout, className, children }) => {
  const navigate = useNavigate()
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  useEffect(() => {
    if (!isConfirmOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsConfirmOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isConfirmOpen])

  const handleConfirm = () => {
    logout()
    setIsConfirmOpen(false)
    navigate('/', { replace: true })
    window.dispatchEvent(new CustomEvent('app-toast', {
      detail: { message: 'Bạn đã đăng xuất thành công.' },
    }))
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsConfirmOpen(true)}
        className={className}
      >
        {children}
      </button>

      {isConfirmOpen && createPortal((
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsConfirmOpen(false)
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-confirmation-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2 id="logout-confirmation-title" className="text-lg font-bold text-slate-900">
              Xác nhận đăng xuất
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              Bạn có chắc chắn muốn đăng xuất?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsConfirmOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
              >
                Xác nhận
              </button>
            </div>
          </section>
        </div>
      ), document.body)}
    </>
  )
}

export default LogoutButton
