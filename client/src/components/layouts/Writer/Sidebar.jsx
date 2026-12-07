import { NavLink } from 'react-router-dom'

const menuGroups = [
  {
    title: 'TỔNG QUAN',
    items: [
      { label: 'Bàn làm việc', to: '/writer/dashboard' },
      { label: 'Thống kê & Doanh thu', to: '/writer/analytics' },
    ],
  },
  {
    title: 'TÁC PHẨM & NỘI DUNG',
    items: [
      { label: 'Quản lý truyện', to: '/writer/stories' },
      { label: 'Thêm truyện mới', to: '/writer/stories/new' },
      { label: 'Quản lý chương', to: '/writer/chapters' },
      { label: 'Quản lý bình luận', to: '/writer/comments' },
      { label: 'Theo dõi kiểm duyệt', to: '/writer/moderation' },
    ],
  },
  {
    title: 'TÀI CHÍNH & VÍ',
    items: [
      { label: 'Yêu cầu rút tiền', to: '/writer/withdrawals' },
      { label: 'Lịch sử thu nhập', to: '/writer/earnings' },
    ],
  },
  {
    title: 'TRỢ GIÚP & AI',
    items: [
      { label: 'AI Đồng sáng tác', to: '/writer/ai-assistant' },
      { label: 'Trợ giúp & Hướng dẫn', to: '/writer/help' },
    ],
  },
]

const WriterSidebar = () => {
  return (
    <aside className="w-64 shrink-0 bg-white border-r border-slate-200/80 flex flex-col justify-between sticky top-0 h-screen">
      <div className="flex flex-col min-h-0 flex-1">
        {/* Brand */}
        <div className="h-16 px-5 flex items-center gap-3 border-b border-slate-100 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-[#1976D2] flex items-center justify-center text-white shadow-xs">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-slate-900 text-sm tracking-tight">InkVerse</span>
              <span className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-violet-100 text-[#7C4DFF] uppercase">
                AI STUDIO
              </span>
            </div>
            <div className="text-[11px] text-slate-400">Studio Tác giả</div>
          </div>
        </div>

        {/* Navigation Groups */}
        <nav className="p-4 space-y-5 overflow-y-auto flex-1">
          {menuGroups.map((group) => (
            <div key={group.title}>
              <h3 className="px-3 text-[10px] font-bold tracking-wider text-slate-400 uppercase mb-1.5">
                {group.title}
              </h3>
              <ul className="space-y-1">
                {group.items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end
                      className={({ isActive }) =>
                        `block px-3 py-2 rounded-xl text-[13px] font-medium transition-all ${
                          isActive
                            ? 'bg-[#1976D2] text-white font-semibold shadow-xs'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Engine Status + Actions */}
      <div className="p-4 border-t border-slate-100 space-y-2 shrink-0">
        <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/70 text-[11px]">
          <span className="flex items-center gap-1.5 text-slate-600 font-medium">
            <span className="w-2 h-2 rounded-full bg-[#2E7D32]"></span>
            AI Engine v2.4
          </span>
          <span className="font-bold text-[#2E7D32] tracking-wide">ACTIVE</span>
        </div>

        <NavLink
          to="/"
          className="flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-xl transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <span>Quay lại Trang Đọc</span>
        </NavLink>

        <button
          type="button"
          className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span>Đăng xuất</span>
        </button>
      </div>
    </aside>
  )
}

export default WriterSidebar
