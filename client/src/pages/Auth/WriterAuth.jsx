import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginWriter, registerWriter } from '../../services/writer.service'

const WriterAuth = ({ initialMode = 'login' }) => {
  const navigate = useNavigate()
  const [mode, setMode] = useState(initialMode)
  const [penName, setPenName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      if (mode === 'login') {
        await loginWriter({ email, password })
        navigate('/writer/stories')
      } else {
        const res = await registerWriter({ penName, email, password })
        setSuccess(res?.message || 'Đăng ký tác giả thành công! Vui lòng đăng nhập.')
        setMode('login')
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Thao tác thất bại.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F7FE] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200/80 shadow-sm p-7 space-y-6">
        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 text-[#7C4DFF] text-xs font-bold">
            ✍️ InkVerse Writer Studio
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            {mode === 'login' ? 'Đăng nhập Tác giả' : 'Đăng ký tài khoản Tác giả'}
          </h1>
          <p className="text-xs text-slate-500">
            Sáng tác, quản lý chương truyện và theo dõi doanh thu thời gian thực
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => {
              setMode('login')
              setError('')
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              mode === 'login' ? 'bg-white text-[#7C4DFF] shadow-xs' : 'text-slate-600'
            }`}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register')
              setError('')
              setSuccess('')
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              mode === 'register' ? 'bg-white text-[#7C4DFF] shadow-xs' : 'text-slate-600'
            }`}
          >
            Đăng ký
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-600 font-medium">
            {error}
          </div>
        )}
        {success && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-[#2E7D32] font-medium">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Bút danh (Pen Name)</label>
              <input
                type="text"
                required
                value={penName}
                onChange={(e) => setPenName(e.target.value)}
                placeholder="Nam Cao"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#7C4DFF] text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="writer@inkverse.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#7C4DFF] text-sm"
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
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#7C4DFF] text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#7C4DFF] hover:bg-violet-700 text-white text-sm font-semibold shadow-xs transition-colors disabled:opacity-60 cursor-pointer"
          >
            {loading
              ? 'Đang xử lý...'
              : mode === 'login'
                ? 'Vào Writer Studio'
                : 'Đăng ký làm Tác giả'}
          </button>
        </form>

        {mode === 'login' && (
          <button
            type="button"
            onClick={() => {
              setEmail('namcao@inkverse.com')
              setPassword('password123')
            }}
            className="w-full py-2 rounded-xl border border-dashed border-slate-300 hover:border-[#7C4DFF] text-xs text-slate-500 hover:text-[#7C4DFF] transition-colors cursor-pointer"
          >
            Điền nhanh tài khoản mẫu (namcao@inkverse.com)
          </button>
        )}

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <Link to="/" className="hover:text-[#1976D2]">← Trang chủ</Link>
          <Link to="/reader/login" className="text-[#1976D2] font-medium hover:underline">
            Đăng nhập Độc giả →
          </Link>
        </div>
      </div>
    </div>
  )
}

export default WriterAuth
