import { useEffect, useState } from 'react'
import { getCurrentAdmin, updateAdminAccountRole } from '../../services/admin.service'

const ROLE_OPTIONS = [
  { value: 'reader', label: 'Độc giả' },
  { value: 'writer', label: 'Tác giả' },
  { value: 'manager', label: 'Người quản lý' },
]

const AccountRoleDialog = ({ account, onClose, onUpdated }) => {
  const [role, setRole] = useState(account?.role || 'reader')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const currentAdmin = getCurrentAdmin()
  const isSelfSuperAdmin = Boolean(
    (currentAdmin?.role === 2 || currentAdmin?.role === '2') && String(currentAdmin?._id) === String(account?._id)
  )

  useEffect(() => {
    setRole(account?.role || 'reader')
  }, [account])

  const submit = async (event) => {
    event.preventDefault()
    if (isSelfSuperAdmin && role !== 'manager') {
      setError('Super Admin không thể tự hạ quyền của chính mình.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const result = await updateAdminAccountRole(account.email, role)
      window.dispatchEvent(new CustomEvent('app-toast', {
        detail: { message: result.message || 'Cập nhật quyền thành công.' },
      }))
      onUpdated?.(result)
      onClose()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Không thể cập nhật quyền tài khoản.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/45 p-4"
      onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onClose() }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-role-title"
        onSubmit={submit}
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id="account-role-title" className="text-lg font-bold text-slate-900">Phân quyền tài khoản</h2>
            <p className="mt-1 text-sm text-slate-600">{account?.name || 'Tài khoản'}</p>
            <p className="text-xs text-slate-400">{account?.email}</p>
          </div>
          <button type="button" onClick={onClose} disabled={busy} aria-label="Đóng" className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50">✕</button>
        </div>

        <label htmlFor="account-role-select" className="mb-2 block text-sm font-semibold text-slate-700">Vai trò</label>
        <select
          id="account-role-select"
          value={role}
          onChange={(event) => setRole(event.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          {ROLE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value} disabled={isSelfSuperAdmin && option.value !== 'manager'}>
              {option.label}{isSelfSuperAdmin && option.value !== 'manager' ? ' (không thể tự hạ quyền)' : ''}
            </option>
          ))}
        </select>

        {error && <p role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} disabled={busy} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">Hủy</button>
          <button type="submit" disabled={busy} className="rounded-xl bg-[#1976D2] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60">
            {busy ? 'Đang cập nhật...' : 'Cập nhật'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default AccountRoleDialog
