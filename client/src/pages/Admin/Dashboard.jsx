import { useState } from 'react'

const monthlyRevenue = [
  { month: 'T1', value: 245, label: '245.0M' },
  { month: 'T2', value: 228, label: '228.0M' },
  { month: 'T3', value: 284, label: '284.0M' },
  { month: 'T4', value: 308, label: '308.0M' },
  { month: 'T5', value: 332, label: '332.0M' },
  { month: 'T6', value: 315, label: '315.0M' },
  { month: 'T7', value: 348, label: '348.0M' },
  { month: 'T8', value: 360, label: '360.0M' },
  { month: 'T9', value: 374, label: '374.0M' },
  { month: 'T10 (Hiện tại)', value: 385.45, label: '385.45M', isCurrent: true },
]

const topStories = [
  {
    rank: 1,
    title: 'Vạn Cổ Đệ Nhất Thần',
    author: 'Phong Thanh Dương',
    revenueVnd: '89,200,000 đ',
    revenueXu: '892,000 Xu',
    coverBg: 'from-blue-600 to-indigo-700',
    trend: 'up',
  },
  {
    rank: 2,
    title: 'Toàn Cầu Băng Phong: Ta...',
    author: 'Mặc Vũ Trần Hương',
    revenueVnd: '64,150,000 đ',
    revenueXu: '641,500 Xu',
    coverBg: 'from-cyan-500 to-blue-600',
    trend: 'up',
  },
  {
    rank: 3,
    title: 'Kiếm Lai: Thiên Địa Nhập...',
    author: 'Phong Hỏa Hí Chư Hầu',
    revenueVnd: '48,900,000 đ',
    revenueXu: '489,000 Xu',
    coverBg: 'from-amber-500 to-orange-600',
    trend: 'flat',
  },
  {
    rank: 4,
    title: 'Dịu Dàng Trao Em Ánh Sa...',
    author: 'Tuyết Miểu Các',
    revenueVnd: '37,820,000 đ',
    revenueXu: '378,200 Xu',
    coverBg: 'from-rose-400 to-pink-600',
    trend: 'up',
  },
]

const aiActivities = [
  {
    story: 'Huyết Chiến Ma Đô',
    chapterInfo: 'Chương 142 • 3,240 từ',
    author: 'Trần Bá Khiêm',
    score: '42.8%',
    scoreTag: 'Rủi ro cao',
    scoreStyle: 'text-rose-600 bg-rose-50 border-rose-200',
    status: 'Cảnh báo vi phạm',
    statusStyle: 'text-rose-600 bg-rose-50 border-rose-200',
  },
  {
    story: 'Giai Điệu Mùa Hè Rực Rỡ',
    chapterInfo: 'Chương 15 • 2,180 từ',
    author: 'Lê Mai Chi',
    score: '98.5%',
    scoreTag: 'An toàn',
    scoreStyle: 'text-[#2E7D32] bg-emerald-50 border-emerald-200',
    status: 'Tự động duyệt',
    statusStyle: 'text-[#2E7D32] bg-emerald-50 border-emerald-200',
  },
  {
    story: 'Trở Về Năm 1990 Làm Phú...',
    chapterInfo: 'Chương 88 • 4,560 từ',
    author: 'Nguyễn Hữu Tài',
    score: '71.2%',
    scoreTag: 'Nghi ngờ',
    scoreStyle: 'text-[#7C4DFF] bg-violet-50 border-violet-200',
    status: 'Chờ duyệt thủ công',
    statusStyle: 'text-blue-700 bg-blue-50 border-blue-200',
  },
  {
    story: 'Võ Thần Tái Thế Giới Ngoại',
    chapterInfo: 'Chương 03 • 1,950 từ',
    author: 'Hoàng Khắc Triều',
    score: '58.0%',
    scoreTag: 'Trùng lặp',
    scoreStyle: 'text-amber-700 bg-amber-50 border-amber-200',
    status: 'Nghi vấn đạo văn',
    statusStyle: 'text-rose-600 bg-rose-50 border-rose-200',
  },
]

const Dashboard = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('Tháng này (Tháng 10/2024)')
  const [hoveredMonth, setHoveredMonth] = useState(null)

  const maxRevenue = 420

  return (
    <div className="space-y-6">
      {/* Top Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs mb-1.5">
            <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#1976D2] font-semibold border border-blue-200/70">
              TELEMETRY V2.4
            </span>
            <span className="text-slate-400">•</span>
            <span className="flex items-center gap-1.5 text-slate-500">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D32]"></span>
              Đồng bộ thời gian thực: 14:32:09
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Dashboard Tổng quan Hệ thống
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Theo dõi số liệu vận hành thời gian thực, doanh thu và cảnh báo AI
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="appearance-none bg-white border border-slate-200 rounded-xl pl-3.5 pr-9 py-2 text-xs font-medium text-slate-700 shadow-xs focus:outline-none focus:border-[#1976D2] cursor-pointer"
            >
              <option>Tháng này (Tháng 10/2024)</option>
              <option>Tháng trước (Tháng 09/2024)</option>
              <option>Quý 3 / 2024</option>
            </select>
            <svg
              className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>

          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2E7D32] hover:bg-emerald-800 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Xuất Excel
          </button>

          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1976D2] border border-blue-200/80 text-xs font-semibold transition-colors cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Làm mới dữ liệu
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1 */}
        <div className="bg-white rounded-2xl border border-slate-200/70 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Tổng User Mới
              </p>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-bold text-slate-900">14,820</span>
                <span className="text-xs font-medium text-slate-500">người</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1976D2] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center gap-1.5 text-xs mb-2.5">
              <span className="font-semibold text-[#2E7D32]">↗ +12.5%</span>
              <span className="text-slate-400">so với tháng trước</span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full w-3/4 bg-[#1976D2] rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white rounded-2xl border border-slate-200/70 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Tổng Doanh Thu (VNĐ)
              </p>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-bold text-[#1976D2]">385,450,000</span>
                <span className="text-xs font-semibold text-[#1976D2]">đ</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1976D2] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center gap-1.5 text-xs mb-2.5">
              <span className="font-semibold text-[#2E7D32]">↑ +18.2%</span>
              <span className="text-slate-400">đạt 109% chỉ tiêu</span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full w-5/6 bg-[#1976D2] rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white rounded-2xl border border-slate-200/70 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Tổng Số Xu Lưu Hành
              </p>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-bold text-[#7C4DFF]">3,854,500</span>
                <span className="text-xs font-semibold text-[#7C4DFF]">Xu</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-[#7C4DFF] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between text-[11px] text-slate-500 mb-2.5">
              <span>Tỷ lệ: 1 Xu = 100 đ</span>
              <span className="font-medium text-slate-600">Khả dụng: 94%</span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full w-[94%] bg-[#7C4DFF] rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white rounded-2xl border border-slate-200/70 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Truyện & Chương Chờ Duyệt
              </p>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-bold text-rose-600">18</span>
                <span className="text-xs font-medium text-slate-500">nội dung</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
          </div>
          <div className="mt-3 space-y-2">
            <div className="px-2.5 py-1.5 rounded-lg bg-rose-50 border border-rose-200/70 text-[11px] font-medium text-rose-600 truncate">
              ⚠ 5 cảnh báo vi phạm AI nghiêm trọng
            </div>
            <a
              href="/admin/ai-moderation"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7C4DFF] hover:underline"
            >
              Chuyển sang kiểm duyệt (UI07) →
            </a>
          </div>
        </div>
      </div>

      {/* Revenue Bar Chart */}
      <div className="bg-white rounded-2xl border border-slate-200/70 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex items-start gap-2.5">
            <div className="p-2 rounded-xl bg-blue-50 text-[#1976D2] mt-0.5">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Biểu đồ cột so sánh Doanh thu Nạp tiền theo từng tháng (Năm 2024)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Dữ liệu tài chính hợp nhất từ cổng thanh toán Momo, VNPay & Chuyển khoản ngân hàng
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 text-slate-600">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#1976D2]"></span>
              <span>Doanh thu thực thu</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-600">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#7C4DFF]"></span>
              <span>Chỉ tiêu đề ra (KPI)</span>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200/70 text-[#1976D2] font-semibold">
              Tổng 10 tháng: 3,194,300,000 đ
            </div>
          </div>
        </div>

        {/* Bars */}
        <div className="relative h-64 flex items-end justify-between gap-2 sm:gap-4 pt-8 pb-2 border-b border-slate-100">
          {monthlyRevenue.map((item, idx) => {
            const heightPercent = Math.round((item.value / maxRevenue) * 100)
            const isHighlighted = item.isCurrent || hoveredMonth === idx
            return (
              <div
                key={item.month}
                onMouseEnter={() => setHoveredMonth(idx)}
                onMouseLeave={() => setHoveredMonth(null)}
                className="flex-1 flex flex-col items-center h-full justify-end group relative cursor-pointer"
              >
                {/* Tooltip */}
                {(item.isCurrent || hoveredMonth === idx) && (
                  <div className="mb-2 px-2 py-0.5 rounded-md bg-[#1976D2] text-white text-[11px] font-semibold shadow-sm whitespace-nowrap">
                    {item.label}
                  </div>
                )}

                <div
                  style={{ height: `${heightPercent}%` }}
                  className={`w-full max-w-[64px] rounded-t-xl transition-all duration-200 ${
                    isHighlighted
                      ? 'bg-[#1976D2] shadow-md shadow-blue-500/20'
                      : 'bg-blue-100/80 hover:bg-blue-200'
                  }`}
                ></div>
              </div>
            )
          })}
        </div>

        {/* X Axis Labels */}
        <div className="flex justify-between gap-2 sm:gap-4 pt-3">
          {monthlyRevenue.map((item) => (
            <div
              key={item.month}
              className={`flex-1 text-center text-xs ${
                item.isCurrent ? 'font-bold text-[#1976D2]' : 'text-slate-500'
              }`}
            >
              {item.month}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom 2 Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Top Stories */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/70 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-violet-50 text-[#7C4DFF]">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                </span>
                <h2 className="text-base font-bold text-slate-900">
                  Top Truyện Doanh Thu Cao Nhất
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-500 text-[11px] font-semibold">
                T10/2024
              </span>
            </div>

            <div className="space-y-4">
              {topStories.map((story) => (
                <div
                  key={story.rank}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        story.rank === 1
                          ? 'bg-violet-100 text-[#7C4DFF]'
                          : 'bg-blue-50 text-[#1976D2]'
                      }`}
                    >
                      {story.rank}
                    </span>
                    <div
                      className={`w-10 h-12 rounded-lg bg-gradient-to-br ${story.coverBg} shrink-0 shadow-xs`}
                    ></div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{story.title}</p>
                      <p className="text-xs text-slate-400 truncate">Tác giả: {story.author}</p>
                      <div className="flex items-center gap-2 mt-0.5 text-xs">
                        <span className="font-bold text-[#1976D2]">{story.revenueVnd}</span>
                        <span className="text-slate-300">•</span>
                        <span className="font-medium text-amber-600">{story.revenueXu}</span>
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-sm font-bold shrink-0 ${
                      story.trend === 'up' ? 'text-[#2E7D32]' : 'text-slate-400'
                    }`}
                  >
                    {story.trend === 'up' ? '↗' : '—'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="mt-6 w-full py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-xs font-semibold text-slate-600 transition-colors cursor-pointer"
          >
            Xem bảng xếp hạng đầy đủ &gt;
          </button>
        </div>

        {/* Right: AI Moderation Activity */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/70 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-violet-50 text-[#7C4DFF]">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </span>
                <h2 className="text-base font-bold text-slate-900">
                  Hoạt động AI Kiểm duyệt gần đây
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-violet-50 text-[#7C4DFF] border border-violet-200/70 text-[11px] font-semibold">
                ⚡ Mô hình: Sentinel-AI v2.4
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    <th className="pb-3 pr-3">Bộ truyện & Chương</th>
                    <th className="pb-3 px-3">Tác giả</th>
                    <th className="pb-3 px-3">Điểm tin cậy AI</th>
                    <th className="pb-3 pl-3 text-right">Trạng thái xử lý</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {aiActivities.map((item) => (
                    <tr key={item.story} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 pr-3">
                        <div className="font-semibold text-slate-800">{item.story}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{item.chapterInfo}</div>
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">{item.author}</td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-800">{item.score}</span>
                          <span
                            className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold ${item.scoreStyle}`}
                          >
                            {item.scoreTag}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${item.statusStyle}`}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-400">
              Hiển thị 4 trong tổng số 18 tác vụ xếp hạng
            </span>
            <button
              type="button"
              className="px-4 py-2 rounded-xl bg-[#7C4DFF] hover:bg-violet-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              Xem tất cả cảnh báo AI (18) →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
