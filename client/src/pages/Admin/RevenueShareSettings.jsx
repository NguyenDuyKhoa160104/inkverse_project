import { useEffect, useState } from 'react'
import { FiPercent, FiSave } from 'react-icons/fi'
import { getRevenueShareSettings, updateRevenueShareSettings } from '../../services/admin.service'

const RevenueShareSettings = () => {
  const [writerPercent, setWriterPercent] = useState('80')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true
    getRevenueShareSettings()
      .then((settings) => { if (active) setWriterPercent(String(settings.writerPercent)) })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || 'Không thể tải thiết lập doanh thu.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const writerValue = Number(writerPercent)
  const platformPercent = Number.isFinite(writerValue) ? 100 - writerValue : 0

  const handleSave = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    if (!Number.isFinite(writerValue) || writerValue < 0 || writerValue > 100) {
      setError('Tỷ lệ phần trăm phải nằm trong khoảng từ 0 đến 100%')
      return
    }
    setSaving(true)
    try {
      const result = await updateRevenueShareSettings(writerValue)
      setWriterPercent(String(result.writerPercent))
      setSuccess(result.message || 'Lưu thiết lập thành công')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Không thể lưu thiết lập doanh thu.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-400">Đang tải cấu hình...</div>

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-wide text-violet-600">Quản trị hệ thống</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">Tỷ lệ chia sẻ doanh thu</h1>
        <p className="mt-1 text-sm text-slate-500">Thiết lập áp dụng cho các giao dịch mua chương phát sinh sau khi lưu.</p>
      </header>

      <form onSubmit={handleSave} className="space-y-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <label className="block max-w-sm space-y-2 text-xs font-semibold text-slate-700">
          <span>% Doanh thu Tác giả</span>
          <div className="relative">
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={writerPercent}
              onChange={(event) => { setWriterPercent(event.target.value); setError(''); setSuccess('') }}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-10 text-lg font-bold text-slate-900 outline-none focus:border-[#1976D2]"
            />
            <FiPercent className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-xs font-semibold text-emerald-700">Tác giả</p>
            <p className="mt-1 text-3xl font-bold text-emerald-800">{writerValue || 0}%</p>
          </div>
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
            <p className="text-xs font-semibold text-blue-700">Nền tảng</p>
            <p className="mt-1 text-3xl font-bold text-blue-800">{platformPercent}%</p>
          </div>
        </div>

        <p className="text-xs text-slate-500">Tổng tỷ lệ luôn bằng 100%. Giao dịch cũ giữ nguyên số Xu đã ghi nhận.</p>
        {error && <p role="alert" className="text-sm font-medium text-rose-600">{error}</p>}
        {success && <p role="status" className="text-sm font-medium text-emerald-700">{success}</p>}
        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#1976D2] px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
          <FiSave /> {saving ? 'Đang lưu...' : 'Lưu thiết lập'}
        </button>
      </form>
    </div>
  )
}

export default RevenueShareSettings
