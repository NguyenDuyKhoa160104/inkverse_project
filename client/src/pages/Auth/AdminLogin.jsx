import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginAdmin } from '../../services/admin.service'

const AdminLogin = () => {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await loginAdmin({ username, password })
      navigate('/admin/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Đăng nhập thất bại.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F7FE] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200/80 shadow-sm p-7 space-y-6">
        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
            🛡️ InkVerse Admin Portal
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Đăng nhập Quản trị viên</h1>
          <p className="text-xs text-slate-500">
            Truy cập bảng điều khiển hệ thống, kiểm duyệt AI &amp; doanh thu
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-600 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Tên đăng nhập (Username)</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#1976D2] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Mật khẩu</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#1976D2] text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-sm font-semibold shadow-xs transition-colors disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Đang xác thực...' : 'Đăng nhập Admin'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setUsername('admin')
            setPassword('12345')
          }}
          className="w-full py-2 rounded-xl border border-dashed border-slate-300 hover:border-[#1976D2] text-xs text-slate-500 hover:text-[#1976D2] transition-colors cursor-pointer"
        >
          Điền nhanh tài khoản Admin mẫu (admin / 12345)
        </button>

        <div className="pt-3 border-t border-slate-100 text-center text-xs text-slate-500">
          <Link to="/" className="hover:text-[#1976D2]">← Quay lại Trang chủ</Link>
        </div>
      </div>
    </div>
  )
}

export default AdminLogin
