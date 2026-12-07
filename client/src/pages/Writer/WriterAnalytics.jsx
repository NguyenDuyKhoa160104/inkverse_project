import { useEffect, useMemo, useState } from 'react'
import { FiBookOpen, FiEye, FiHeart } from 'react-icons/fi'
import { getWriterAnalytics } from '../../services/writer.service'

const formatXu = (value) => Number(value || 0).toLocaleString('vi-VN', { maximumFractionDigits: 2 })

const LineChart = ({ points }) => {
  const width = 900
  const height = 320
  const padding = { top: 24, right: 66, bottom: 48, left: 62 }
  const plotWidth = width - padding.left - padding.right
  const plotHeight = height - padding.top - padding.bottom
  const maxReads = Math.max(1, ...points.map((point) => point.reads || 0))
  const maxRevenue = Math.max(1, ...points.map((point) => point.revenueXu || 0))
  const x = (index) => padding.left + (points.length < 2 ? plotWidth / 2 : index * plotWidth / (points.length - 1))
  const y = (value, max) => padding.top + plotHeight - (value / max) * plotHeight
  const readPath = points.map((point, index) => `${index ? 'L' : 'M'} ${x(index)} ${y(point.reads || 0, maxReads)}`).join(' ')
  const revenuePath = points.map((point, index) => `${index ? 'L' : 'M'} ${x(index)} ${y(point.revenueXu || 0, maxRevenue)}`).join(' ')
  const labelStep = Math.max(1, Math.ceil(points.length / 7))

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Biểu đồ lượt đọc và doanh thu theo thời gian" className="min-w-[720px] w-full">
        {[0, 1, 2, 3, 4].map((tick) => {
          const gridY = padding.top + (plotHeight * tick) / 4
          return (
            <g key={tick}>
              <line x1={padding.left} y1={gridY} x2={width - padding.right} y2={gridY} stroke="#e2e8f0" strokeDasharray="4 5" />
              <text x={padding.left - 10} y={gridY + 4} textAnchor="end" fill="#94a3b8" fontSize="10">{Math.round(maxReads * (4 - tick) / 4).toLocaleString('vi-VN')}</text>
              <text x={width - padding.right + 10} y={gridY + 4} textAnchor="start" fill="#94a3b8" fontSize="10">{formatXu(maxRevenue * (4 - tick) / 4)}</text>
            </g>
          )
        })}
        {points.length > 0 && <>
          <path d={readPath} fill="none" stroke="#1976D2" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d={revenuePath} fill="none" stroke="#7C4DFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {points.map((point, index) => (
            <g key={point.date}>
              <circle cx={x(index)} cy={y(point.reads || 0, maxReads)} r="4" fill="#1976D2"><title>{point.label}: {point.reads} lượt đọc</title></circle>
              <circle cx={x(index)} cy={y(point.revenueXu || 0, maxRevenue)} r="4" fill="#7C4DFF"><title>{point.label}: {formatXu(point.revenueXu)} Xu</title></circle>
              {(index % labelStep === 0 || index === points.length - 1) && <text x={x(index)} y={height - 16} textAnchor="middle" fill="#64748b" fontSize="10">{point.label}</text>}
            </g>
          ))}
        </>}
      </svg>
    </div>
  )
}

const WriterAnalytics = () => {
  const [period, setPeriod] = useState('week')
  const [data, setData] = useState({ totals: { reads: 0, favorites: 0, revenueXu: 0 }, chart: [], topChapters: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    getWriterAnalytics(period)
      .then((result) => { if (active) setData(result) })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || 'Không thể tải thống kê tác giả.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [period])

  const totals = useMemo(() => [
    { label: 'Tổng lượt đọc', value: Number(data.totals?.reads || 0).toLocaleString('vi-VN'), icon: FiEye, style: 'text-blue-700 bg-blue-50' },
    { label: 'Tổng yêu thích', value: Number(data.totals?.favorites || 0).toLocaleString('vi-VN'), icon: FiHeart, style: 'text-rose-700 bg-rose-50' },
    { label: 'Tổng doanh thu Xu', value: `${formatXu(data.totals?.revenueXu)} Xu`, icon: FiBookOpen, style: 'text-violet-700 bg-violet-50' },
  ], [data.totals])

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Thống kê lượt đọc &amp; doanh thu</h1>
        <p className="mt-1 text-sm text-slate-500">Tổng hợp các truyện bạn sở hữu và doanh thu Xu đã ghi nhận.</p>
      </header>

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

      <section className="grid gap-4 sm:grid-cols-3">
        {totals.map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.style}`}><Icon className="h-5 w-5" /></div>
              <p className="mt-4 text-xs font-medium text-slate-500">{item.label}</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{item.value}</p>
            </div>
          )
        })}
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-slate-900">Biến động lượt đọc và doanh thu</h2>
            <p className="mt-1 text-xs text-slate-500">Lượt đọc dùng trục trái; doanh thu dùng trục phải.</p>
          </div>
          <select value={period} onChange={(event) => setPeriod(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-[#1976D2]">
            <option value="week">Tuần gần nhất</option>
            <option value="month">30 ngày gần nhất</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-4 text-xs font-semibold">
          <span className="inline-flex items-center gap-2 text-blue-700"><span className="h-2.5 w-2.5 rounded-full bg-blue-600" />Lượt đọc</span>
          <span className="inline-flex items-center gap-2 text-violet-700"><span className="h-2.5 w-2.5 rounded-full bg-violet-600" />Doanh thu Xu</span>
        </div>
        {loading ? <div className="p-12 text-center text-sm text-slate-400">Đang tải biểu đồ...</div> : data.chart?.length ? <LineChart points={data.chart} /> : <div className="p-12 text-center text-sm text-slate-400">Chưa có dữ liệu trong kỳ này.</div>}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-bold text-slate-900">Top chương doanh thu cao nhất</h2>
        </div>
        {data.topChapters?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-xs">
              <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-400">
                <tr><th className="px-5 py-3">Tên truyện</th><th className="px-4 py-3">Tên chương</th><th className="px-4 py-3 text-right">Lượt mua</th><th className="px-5 py-3 text-right">Tổng Xu thu được</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.topChapters.map((chapter, index) => (
                  <tr key={`${chapter.storyTitle}-${chapter.chapterTitle}-${index}`}>
                    <td className="px-5 py-3.5 font-semibold text-slate-800">{chapter.storyTitle}</td>
                    <td className="px-4 py-3.5 text-slate-600">{chapter.chapterNumber ? `Chương ${chapter.chapterNumber}: ` : ''}{chapter.chapterTitle}</td>
                    <td className="px-4 py-3.5 text-right text-slate-600">{Number(chapter.purchaseCount).toLocaleString('vi-VN')}</td>
                    <td className="px-5 py-3.5 text-right font-bold text-violet-700">{formatXu(chapter.revenueXu)} Xu</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="p-8 text-center text-sm text-slate-400">Chưa phát sinh giao dịch mua chương.</p>}
      </section>
    </div>
  )
}

export default WriterAnalytics
