import { useCallback, useEffect, useMemo, useState } from 'react'
import { FiDownload, FiRefreshCw, FiUsers, FiDollarSign, FiCreditCard, FiBookOpen } from 'react-icons/fi'
import { exportAdminDashboardExcel, getAdminDashboardStats } from '../../services/admin.service'

const numberFormat = new Intl.NumberFormat('vi-VN')
const formatNumber = (value) => numberFormat.format(Number(value) || 0)

const KPI_CARDS = [
  { key: 'newUsers', label: 'Tổng người dùng mới', unit: 'tài khoản', icon: FiUsers, color: 'blue' },
  { key: 'totalTopupVnd', label: 'Tổng doanh thu nạp tiền', unit: 'VNĐ', icon: FiDollarSign, color: 'emerald' },
  { key: 'totalPaidXu', label: 'Tổng Xu đã thanh toán', unit: 'Xu', icon: FiCreditCard, color: 'amber' },
  { key: 'pendingStories', label: 'Tổng truyện chờ duyệt', unit: 'truyện', icon: FiBookOpen, color: 'violet' },
]

const colorStyles = {
  blue: 'bg-blue-50 text-[#1976D2]',
  emerald: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  violet: 'bg-violet-50 text-violet-700',
}

const Dashboard = () => {
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState('')

  const loadReport = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    else setLoading(true)
    setError('')
    try {
      setReport(await getAdminDashboardStats())
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Không thể tải số liệu tổng quan.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => { loadReport() }, [loadReport])

  const maxRevenue = useMemo(
    () => Math.max(1, ...(report?.monthlyRevenue || []).map((item) => Number(item.revenueVnd) || 0)),
    [report?.monthlyRevenue],
  )

  const handleExport = async () => {
    setExporting(true)
    setError('')
    try {
      const response = await exportAdminDashboardExcel(report)
      const blobUrl = URL.createObjectURL(new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      }))
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = `inkverse-bao-cao-quan-tri-${new Date().toISOString().slice(0, 10)}.xlsx`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Không thể tải báo cáo Excel.')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1976D2]">Quản trị hệ thống</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Tổng quan quản trị</h1>
          <p className="mt-1 text-sm text-slate-500">Số liệu tổng hợp trực tiếp từ tài khoản, truyện và giao dịch thực tế.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting || loading || !report}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FiDownload /> {exporting ? 'Đang xuất...' : 'Xuất Excel'}
          </button>
          <button
            type="button"
            onClick={() => loadReport(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <FiRefreshCw className={refreshing ? 'animate-spin' : ''} /> Làm mới dữ liệu
          </button>
        </div>
      </header>

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Chỉ số tổng quan">
        {KPI_CARDS.map(({ key, label, unit, icon: Icon, color }) => (
          <article key={key} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-xs font-semibold text-slate-500">{label}</h2>
                <p className="mt-3 break-all text-2xl font-bold tracking-tight text-slate-900">
                  {loading ? '—' : formatNumber(report?.kpis?.[key])}
                </p>
                <p className="mt-1 text-xs text-slate-400">{unit}</p>
              </div>
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colorStyles[color]}`}>
                <Icon className="h-5 w-5" />
              </span>
            </div>
          </article>
        ))}
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Doanh thu nạp tiền theo tháng</h2>
            <p className="mt-1 text-xs text-slate-500">Tổng VNĐ từ các giao dịch nạp tiền đã xác nhận thành công, 12 tháng gần nhất.</p>
          </div>
          <span className="mt-2 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#1976D2] sm:mt-0">
            {loading ? 'Đang tải...' : `Tổng 12 tháng: ${formatNumber((report?.monthlyRevenue || []).reduce((sum, item) => sum + (Number(item.revenueVnd) || 0), 0))} VNĐ`}
          </span>
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center text-sm text-slate-400">Đang tải biểu đồ...</div>
        ) : (report?.monthlyRevenue || []).length === 0 ? (
          <div className="flex h-64 items-center justify-center text-sm text-slate-400">Chưa có dữ liệu doanh thu.</div>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <div className="flex h-64 min-w-[680px] items-end justify-between gap-2 border-b border-slate-100 px-1 pb-2 sm:gap-4">
              {report.monthlyRevenue.map((item) => {
                const value = Number(item.revenueVnd) || 0
                const height = value === 0 ? 2 : Math.max(5, (value / maxRevenue) * 100)
                return (
                  <div key={item.month} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end">
                    <div className="mb-2 h-8 text-center text-[10px] font-medium text-slate-500 opacity-0 transition group-hover:opacity-100" title={`${item.label}: ${formatNumber(value)} VNĐ`}>
                      {value ? `${formatNumber(value)} đ` : '0 đ'}
                    </div>
                    <div
                      title={`${item.label}: ${formatNumber(value)} VNĐ`}
                      style={{ height: `${height}%` }}
                      className="w-full max-w-14 rounded-t-lg bg-blue-500 transition-colors group-hover:bg-blue-700"
                    />
                    <span className="mt-3 whitespace-nowrap text-[10px] text-slate-500">{item.label}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

export default Dashboard
