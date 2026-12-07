import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { FiBookOpen, FiDollarSign, FiLogOut, FiSearch } from 'react-icons/fi'
import { getCurrentReader, getReaderProfile, logoutReader, updateCurrentReader } from '../../../services/reader.service'
import LogoutButton from '../../auth/LogoutButton'

const navItems = [
  { label: 'Trang chủ', to: '/', end: true },
  { label: 'Thể loại', to: '/explore' },
  { label: 'Bảng xếp hạng', to: '/rankings' },
  { label: 'Tủ sách', to: '/library' },
  { label: 'Tìm kiếm', to: '/search' },
  { label: 'Nạp Xu', to: '/topup' },
]

const ReaderHeader = () => {
  const navigate = useNavigate()
  const [reader, setReader] = useState(() => getCurrentReader())
  const [quickSearch, setQuickSearch] = useState('')
  const readerKey = reader?._id || reader?.email || (reader ? 'reader' : '')

  useEffect(() => {
    const syncAuth = () => setReader(getCurrentReader())
    window.addEventListener('auth-change', syncAuth)
    window.addEventListener('storage', syncAuth)
    return () => {
      window.removeEventListener('auth-change', syncAuth)
      window.removeEventListener('storage', syncAuth)
    }
  }, [])

  useEffect(() => {
    if (!readerKey) return

    let active = true
    getReaderProfile()
      .then((profile) => {
        if (active && profile?.reader) {
          updateCurrentReader(profile.reader)
        }
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [readerKey])

  const handleQuickSearchSubmit = (e) => {
    e.preventDefault()
    const q = quickSearch.trim()
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search')
  }

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left: Logo + Nav */}
        <div className="flex items-center gap-7">
          <NavLink to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#1976D2] flex items-center justify-center text-white shadow-xs">
              <FiBookOpen className="w-4 h-4" />
            </div>
            <span className="font-bold text-slate-900 text-base tracking-tight">InkVerse</span>
            <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-violet-100 text-[#7C4DFF]">
              AI
            </span>
          </NavLink>

          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-[#1976D2] bg-blue-50 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Right: Quick Search + Auth State */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <form onSubmit={handleQuickSearchSubmit} className="hidden md:block relative w-44 lg:w-52">
            <FiSearch className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder="Tìm kiếm tên, tác giả..."
              className="w-full bg-slate-50 border border-slate-200 rounded-full pl-8 pr-3 py-1.5 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#1976D2] transition-colors"
            />
          </form>

          {reader ? (
            <>
              {/* Coin Wallet Pill */}
              <Link
                to="/topup"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-50 border border-violet-200/80 text-[#7C4DFF] text-xs font-bold whitespace-nowrap hover:bg-violet-100 transition-colors"
              >
                <FiDollarSign className="w-3.5 h-3.5" />
                <span>{Number(reader.walletBalance || 0).toLocaleString('vi-VN')} Xu</span>
              </Link>

              {/* User Avatar & Name */}
              <div className="flex items-center gap-2 pl-1">
                {reader.avatarUrl ? (
                  <img
                    src={reader.avatarUrl}
                    alt={reader.fullName}
                    className="w-8 h-8 rounded-full object-cover border border-slate-200"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-[#1976D2] text-white flex items-center justify-center text-xs font-bold">
                    {(reader.fullName || 'R').charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="hidden sm:inline text-xs font-semibold text-slate-800 max-w-[120px] truncate">
                  {reader.fullName || 'Độc giả'}
                </span>
              </div>

              <Link to="/profile" className="hidden sm:inline rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-[#1976D2]">Hồ sơ</Link>

              <LogoutButton
                logout={logoutReader}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <FiLogOut className="w-3.5 h-3.5" />
                <span>Đăng xuất</span>
              </LogoutButton>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="px-3.5 py-1.5 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors whitespace-nowrap"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default ReaderHeader
