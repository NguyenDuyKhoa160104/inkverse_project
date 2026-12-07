import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCurrentAdmin, logoutAdmin } from '../../../services/admin.service'
import LogoutButton from '../../auth/LogoutButton'

const AdminHeader = () => {
  const [admin, setAdmin] = useState(() => getCurrentAdmin())

  useEffect(() => {
    const syncAuth = () => setAdmin(getCurrentAdmin())
    window.addEventListener('auth-change', syncAuth)
    window.addEventListener('storage', syncAuth)
    return () => {
      window.removeEventListener('auth-change', syncAuth)
      window.removeEventListener('storage', syncAuth)
    }
  }, [])

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
      {/* Search Bar */}
      <div className="flex-1 max-w-xl relative">
        <svg
          className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="search"
          placeholder="Tìm kiếm tác phẩm, tác giả, tác vụ kiểm duyệt..."
          className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#1976D2] focus:ring-2 focus:ring-blue-500/15 transition-all"
        />
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3">
        {/* Engine Online Pill */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-50 border border-violet-200/70 text-[#7C4DFF] text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-[#7C4DFF] animate-pulse"></span>
          Engine Online
        </div>

        <div className="h-6 w-px bg-slate-200 mx-1"></div>

        {admin ? (
          <>
            <Link to="/admin/profile" className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-[#1976D2]">Hồ sơ</Link>
            {/* User Profile */}
            <div className="flex items-center gap-2.5">
              {admin.avatarUrl ? (
                <img
                  src={admin.avatarUrl}
                  alt={admin.username}
                  className="w-9 h-9 rounded-full object-cover border border-slate-200"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-[#1976D2] text-white flex items-center justify-center font-semibold text-sm shadow-sm">
                  {(admin.username || 'A').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="hidden md:block leading-tight">
                <div className="text-sm font-semibold text-slate-800">{admin.username || 'Admin'}</div>
                <div className="text-[11px] text-slate-400">{admin.role || 'Super Admin'}</div>
              </div>
            </div>

            <LogoutButton
              logout={logoutAdmin}
              className="px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Đăng xuất
            </LogoutButton>
          </>
        ) : (
          <Link
            to="/admin/login"
            className="px-4 py-2 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors whitespace-nowrap"
          >
            Đăng nhập Admin
          </Link>
        )}
      </div>
    </header>
  )
}

export default AdminHeader
