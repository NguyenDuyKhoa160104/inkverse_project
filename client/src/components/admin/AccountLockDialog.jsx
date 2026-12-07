import { useState } from 'react'

const AccountLockDialog = ({ accountName, isSubmitting = false, onCancel, onConfirm }) => {
  const [duration, setDuration] = useState('3d')
  const [reason, setReason] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    const trimmedReason = reason.trim()
    if (!trimmedReason || isSubmitting) return
    onConfirm({ duration, banReason: trimmedReason })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) onCancel()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-lock-title"
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
      >
        <h2 id="account-lock-title" className="text-lg font-bold text-slate-900">
          Khóa tài khoản
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Thiết lập thời hạn và lý do khóa {accountName ? `tài khoản ${accountName}` : 'tài khoản này'}.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="account-lock-duration" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Thời hạn khóa
            </label>
            <select
              id="account-lock-duration"
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
              disabled={isSubmitting}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-[#1976D2] focus:outline-none"
            >
              <option value="3d">3 ngày</option>
              <option value="7d">7 ngày</option>
              <option value="permanent">Vĩnh viễn</option>
            </select>
          </div>

          <div>
            <label htmlFor="account-lock-reason" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Lý do khóa <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="account-lock-reason"
              required
              rows={3}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              disabled={isSubmitting}
              placeholder="Ví dụ: Spam bình luận"
              className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:border-[#1976D2] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !reason.trim()}
              className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Đang khóa...' : 'Xác nhận'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default AccountLockDialog
