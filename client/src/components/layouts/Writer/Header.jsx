import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getCurrentWriter, logoutWriter } from '../../../services/writer.service'

const WriterHeader = () => {
  const navigate = useNavigate()
  const [writer, setWriter] = useState(() => getCurrentWriter())

  useEffect(() => {
    const syncAuth = () => setWriter(getCurrentWriter())
    window.addEventListener('auth-change', syncAuth)
    window.addEventListener('storage', syncAuth)
    return () => {
      window.removeEventListener('auth-change', syncAuth)
      window.removeEventListener('storage', syncAuth)
    }
  }, [])

  const handleLogout = () => {
    logoutWriter()
    navigate('/writer/login')
  }

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
      {/* Search Bar */}
      <div className="flex-1 max-w-md relative">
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
          placeholder="Tìm kiếm tác phẩm, tập, chương..."
          className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#1976D2] transition-all"
        />
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3">
        {writer ? (
          <>
            {/* Writer Wallet */}
            <div className="hidden md:flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center text-xs font-bold">
                🪙
              </div>
              <div className="leading-tight">
                <div className="text-[10px] text-slate-400 font-medium">Số dư tác giả</div>
                <div className="text-xs font-bold text-slate-800">
                  {Number(writer.revenueBalance || 0).toLocaleString('vi-VN')} đ
                </div>
              </div>
            </div>

            {/* Create New Button */}
            <Link
              to="/writer/stories/new"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors whitespace-nowrap"
            >
              <span>+ Tạo mới</span>
            </Link>

            <div className="h-6 w-px bg-slate-200 mx-0.5"></div>

            {/* Writer Profile */}
            <div className="flex items-center gap-2.5">
              <div className="hidden sm:block text-right leading-tight">
                <div className="text-xs font-bold text-slate-800">{writer.penName || 'Tác giả'}</div>
                <div className="text-[11px] text-slate-400 truncate max-w-[140px]">{writer.email || 'Writer Studio'}</div>
              </div>
              {writer.avatarUrl ? (
                <img
                  src={writer.avatarUrl}
                  alt={writer.penName}
                  className="w-9 h-9 rounded-full object-cover border border-slate-200"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-[#7C4DFF] text-white flex items-center justify-center font-semibold text-sm">
                  {(writer.penName || 'W').charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Đăng xuất
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/writer/login"
              className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Đăng nhập
            </Link>
            <Link
              to="/writer/register"
              className="px-3.5 py-2 rounded-xl bg-[#7C4DFF] hover:bg-violet-700 text-white text-xs font-semibold shadow-xs transition-colors whitespace-nowrap"
            >
              Đăng ký Tác giả
            </Link>
          </div>
        )}
      </div>
    </header>
  )
}

export default WriterHeader
