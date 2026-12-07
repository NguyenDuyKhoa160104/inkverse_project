import { NavLink } from 'react-router-dom'

const footerLinks = [
  { label: 'Trang chủ', to: '/' },
  { label: 'Thể loại', to: '/explore' },
  { label: 'Bảng xếp hạng', to: '/rankings' },
  { label: 'Tủ sách', to: '/library' },
  { label: 'Tìm kiếm', to: '/search' },
  { label: 'Nạp Xu', to: '/topup' },
  { label: 'Điều khoản dịch vụ', to: '/terms' },
]

const ReaderFooter = () => {
  return (
    <footer className="bg-white border-t border-slate-200/80 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-blue-50 text-[#1976D2] flex items-center justify-center">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <span className="text-sm font-bold text-slate-800">InkVerse Reader Portal</span>
          </div>

          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
            {footerLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className="hover:text-[#1976D2] transition-colors"
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
          <p>
            &copy; {new Date().getFullYear()} InkVerse Publishing. All rights reserved. Nền tảng đọc truyện trực tuyến hỗ trợ trợ lý AI.
          </p>
          <span className="flex items-center gap-1.5 text-slate-500 font-medium">
            <svg className="w-3.5 h-3.5 text-[#1976D2]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            Hệ thống AI kiểm duyệt bảo mật
          </span>
        </div>
      </div>
    </footer>
  )
}

export default ReaderFooter
