import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FiCheckCircle, FiCopy, FiDollarSign, FiShield, FiXCircle } from 'react-icons/fi'
import {
  cancelReaderTopupOrder,
  createReaderTopupOrder,
  getCurrentReader,
  getReaderTransactions,
  getReaderTopupOrder,
  updateCurrentReader,
} from '../../services/reader.service'

const MIN_TOPUP_VND = 10000
const XU_TO_VND = 100

const PACKAGES = [
  { id: 'p0', xu: 30, bonus: 0, price: 3000 },
  { id: 'p10', xu: 100, bonus: 0, price: 10000 },
  { id: 'p20', xu: 200, bonus: 0, price: 20000 },
  { id: 'p1', xu: 500, bonus: 0, price: 50000 },
  { id: 'p2', xu: 1200, bonus: 100, price: 100000, popular: true },
  { id: 'p3', xu: 3000, bonus: 400, price: 250000 },
  { id: 'p4', xu: 6500, bonus: 1000, price: 500000 },
]

const formatVnd = (amount) => `${Number(amount || 0).toLocaleString('vi-VN')} VNĐ`
const showWalletToast = (message) => {
  window.setTimeout(() => window.dispatchEvent(new CustomEvent('app-toast', { detail: { message } })), 0)
}
const activeOrderStorageKey = () => {
  const reader = getCurrentReader()
  return `readerActiveTopupOrder:${reader?._id || reader?.id || reader?.email || 'current'}`
}
const getTransactionMonths = (items) => {
  const values = new Set([new Date().toISOString().slice(0, 7)])
  items.forEach((item) => {
    if (item?.createdAt) values.add(new Date(item.createdAt).toISOString().slice(0, 7))
  })
  return [...values].sort((a, b) => b.localeCompare(a)).map((value) => ({
    value,
    label: new Date(`${value}-01T00:00:00.000Z`).toLocaleDateString('vi-VN', { month: 'long', year: 'numeric', timeZone: 'UTC' }),
  }))
}

const Topup = () => {
  const [selectedPackageId, setSelectedPackageId] = useState('')
  const [customAmount, setCustomAmount] = useState('')
  const [walletBalance, setWalletBalance] = useState(() => Number(getCurrentReader()?.walletBalance || 0))
  const [transactions, setTransactions] = useState([])
  const [monthFilter, setMonthFilter] = useState('')
  const [availableMonths, setAvailableMonths] = useState(() => getTransactionMonths([]))
  const [activeOrder, setActiveOrder] = useState(null)
  const [bank, setBank] = useState(null)
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [creating, setCreating] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState('')
  const [copiedField, setCopiedField] = useState('')
  const notifiedOrdersRef = useRef(new Set())

  const selectedPackage = PACKAGES.find((item) => item.id === selectedPackageId) || null
  const amountVnd = selectedPackage ? selectedPackage.price : Number(customAmount || 0)
  const xuAmount = selectedPackage
    ? selectedPackage.xu + selectedPackage.bonus
    : Math.floor(amountVnd / XU_TO_VND)

  const refreshHistory = useCallback(async () => {
    const result = await getReaderTransactions(monthFilter ? { month: monthFilter } : {})
    const items = Array.isArray(result?.transactions) ? result.transactions : []
    setTransactions(items)
    if (!monthFilter) setAvailableMonths(getTransactionMonths(items))
    return items
  }, [monthFilter])

  const notifyOrderResult = useCallback((order) => {
    if (!order?.orderCode || notifiedOrdersRef.current.has(order.orderCode)) return
    if (order.status === 'PAID') {
      notifiedOrdersRef.current.add(order.orderCode)
      sessionStorage.removeItem(activeOrderStorageKey())
      showWalletToast('Nạp tiền thành công')
    } else if (order.status === 'FAILED') {
      notifiedOrdersRef.current.add(order.orderCode)
      sessionStorage.removeItem(activeOrderStorageKey())
      showWalletToast('Giao dịch không thành công')
    }
  }, [])

  useEffect(() => {
    const storageKey = activeOrderStorageKey()
    const orderCode = sessionStorage.getItem(storageKey)
    if (!orderCode) return undefined
    let active = true
    getReaderTopupOrder(orderCode)
      .then((result) => {
        if (!active) return
        setActiveOrder(result.order)
        setBank(result.bank)
        if (typeof result.walletBalance === 'number') {
          setWalletBalance(result.walletBalance)
          if (result.order.status === 'PAID') updateCurrentReader({ walletBalance: result.walletBalance })
        }
        notifyOrderResult(result.order)
        if (['PAID', 'FAILED'].includes(result.order.status)) refreshHistory().catch(() => {})
      })
      .catch(() => sessionStorage.removeItem(storageKey))
    return () => { active = false }
  }, [notifyOrderResult, refreshHistory])

  useEffect(() => {
    let active = true
    getReaderTransactions(monthFilter ? { month: monthFilter } : {})
      .then((result) => {
        if (!active) return
        const items = Array.isArray(result?.transactions) ? result.transactions : []
        setTransactions(items)
        if (!monthFilter) setAvailableMonths(getTransactionMonths(items))
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || 'Không thể tải lịch sử nạp tiền.')
      })
      .finally(() => { if (active) setLoadingHistory(false) })
    return () => { active = false }
  }, [monthFilter])

  useEffect(() => {
    const syncWallet = () => setWalletBalance(Number(getCurrentReader()?.walletBalance || 0))
    window.addEventListener('auth-change', syncWallet)
    window.addEventListener('storage', syncWallet)
    return () => {
      window.removeEventListener('auth-change', syncWallet)
      window.removeEventListener('storage', syncWallet)
    }
  }, [])

  useEffect(() => {
    if (!activeOrder?.orderCode || !['PENDING', 'PROCESSING'].includes(activeOrder.status)) return undefined
    let active = true
    let timer
    const checkPayment = async () => {
      try {
        const result = await getReaderTopupOrder(activeOrder.orderCode)
        if (!active) return
        setActiveOrder((current) => current?.orderCode === result.order.orderCode
          ? { ...current, ...result.order }
          : result.order)
        if (result.bank) setBank(result.bank)
        if (typeof result.walletBalance === 'number') {
          setWalletBalance(result.walletBalance)
          if (result.order.status === 'PAID') updateCurrentReader({ walletBalance: result.walletBalance })
        }
        notifyOrderResult(result.order)
        if (['PAID', 'FAILED'].includes(result.order.status)) await refreshHistory()
      } catch {
        // Keep the QR available; SePay will confirm the transfer through its webhook.
      }
      if (active) timer = window.setTimeout(checkPayment, 4000)
    }
    timer = window.setTimeout(checkPayment, 3000)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [activeOrder?.orderCode, activeOrder?.status, notifyOrderResult, refreshHistory])

  const validationMessage = useMemo(() => {
    if (!selectedPackageId && !customAmount.trim()) return 'Vui lòng chọn gói nạp hoặc nhập số tiền muốn nạp.'
    if (!Number.isSafeInteger(amountVnd)) return 'Vui lòng nhập số tiền hợp lệ.'
    if (!selectedPackageId && amountVnd < MIN_TOPUP_VND) return 'Số tiền tùy chỉnh tối thiểu là 10.000 VNĐ.'
    if (amountVnd % XU_TO_VND !== 0) return 'Số tiền nạp cần là bội số của 100 VNĐ để quy đổi Xu chính xác.'
    return ''
  }, [amountVnd, customAmount, selectedPackageId])

  const handleCreateOrder = async () => {
    setError('')
    if (validationMessage) {
      setError(validationMessage)
      return
    }

    setCreating(true)
    try {
      const payload = selectedPackageId ? { packageId: selectedPackageId } : { amountVnd }
      const result = await createReaderTopupOrder(payload)
      setActiveOrder(result.order)
      setBank(result.bank)
      sessionStorage.setItem(activeOrderStorageKey(), result.order.orderCode)
      await refreshHistory()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Không thể tạo mã QR nạp tiền. Vui lòng thử lại.')
      refreshHistory().catch(() => {})
    } finally {
      setCreating(false)
    }
  }

  const handleCancelOrder = async () => {
    if (!activeOrder?.orderCode) return
    setCancelling(true)
    setError('')
    try {
      const result = await cancelReaderTopupOrder(activeOrder.orderCode)
      setActiveOrder((current) => current?.orderCode === result.order.orderCode
        ? { ...current, ...result.order }
        : result.order)
      if (result.bank) setBank(result.bank)
      if (typeof result.walletBalance === 'number') {
        setWalletBalance(result.walletBalance)
        if (result.order.status === 'PAID') updateCurrentReader({ walletBalance: result.walletBalance })
      }
      notifyOrderResult(result.order)
      await refreshHistory()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Không thể hủy giao dịch lúc này.')
    } finally {
      setCancelling(false)
    }
  }

  const handleCheckPayment = async () => {
    if (!activeOrder?.orderCode) return
    setChecking(true)
    setError('')
    try {
      const result = await getReaderTopupOrder(activeOrder.orderCode)
      setActiveOrder((current) => current?.orderCode === result.order.orderCode
        ? { ...current, ...result.order }
        : result.order)
      setBank(result.bank)
      if (typeof result.walletBalance === 'number') {
        setWalletBalance(result.walletBalance)
        if (result.order.status === 'PAID') updateCurrentReader({ walletBalance: result.walletBalance })
      }
      notifyOrderResult(result.order)
      await refreshHistory()
      if (result.order.status === 'PENDING') {
        showWalletToast('SePay chưa xác nhận khoản chuyển. Hệ thống sẽ tiếp tục kiểm tra.')
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Không thể kiểm tra trạng thái giao dịch lúc này.')
    } finally {
      setChecking(false)
    }
  }

  const copyValue = async (field, value) => {
    try {
      await navigator.clipboard.writeText(String(value))
      setCopiedField(field)
      window.setTimeout(() => setCopiedField(''), 1800)
    } catch {
      setError('Không thể sao chép. Vui lòng chọn và sao chép nội dung thủ công.')
    }
  }

  const statusPresentation = (status) => {
    if (status === 'SUCCESS' || status === 'PAID') return { label: 'Thành công', style: 'border-emerald-200 bg-emerald-50 text-emerald-700' }
    if (status === 'FAILED') return { label: 'Thất bại', style: 'border-rose-200 bg-rose-50 text-rose-700' }
    if (status === 'PROCESSING') return { label: 'Đang xác nhận', style: 'border-blue-200 bg-blue-50 text-blue-700' }
    return { label: 'Đang xử lý', style: 'border-amber-200 bg-amber-50 text-amber-700' }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[#7C4DFF]">
          <FiDollarSign className="h-3.5 w-3.5" />
          <span>Ví Xu InkVerse</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Nạp Xu mở khóa chương</h1>
        <p className="mt-1 text-sm text-slate-500">Quét mã QR bằng ứng dụng ngân hàng để chuyển khoản qua SePay. Tỷ lệ quy đổi: 100 VNĐ = 1 Xu.</p>
        <p className="mt-3 inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2 text-sm font-semibold text-[#7C4DFF]">
          Số dư hiện tại: {walletBalance.toLocaleString('vi-VN')} Xu
        </p>
      </header>

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

      <section aria-labelledby="topup-packages-title" className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="topup-packages-title" className="text-base font-bold text-slate-900">Chọn gói nạp</h2>
            <p className="text-xs text-slate-500">Gói nạp có thể kèm Xu thưởng.</p>
          </div>
          {selectedPackage && <p className="text-xs font-semibold text-[#7C4DFF]">Đang nhận {(selectedPackage.xu + selectedPackage.bonus).toLocaleString('vi-VN')} Xu</p>}
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {PACKAGES.map((item) => {
            const active = item.id === selectedPackageId
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => { setSelectedPackageId(item.id); setCustomAmount(''); setError('') }}
                className={`relative rounded-2xl border p-4 text-left transition-colors ${active ? 'border-[#1976D2] bg-blue-50 ring-2 ring-blue-500/15' : 'border-slate-200 bg-white hover:border-blue-300'}`}
              >
                {item.popular && <span className="absolute -top-2 right-2 rounded-full bg-[#7C4DFF] px-2 py-0.5 text-[9px] font-bold text-white">Phổ biến</span>}
                <div className="text-lg font-bold text-[#1976D2]">{(item.xu + item.bonus).toLocaleString('vi-VN')} Xu</div>
                {item.bonus > 0 && <div className="mt-0.5 text-[10px] font-semibold text-emerald-700">Tặng {item.bonus.toLocaleString('vi-VN')} Xu</div>}
                <div className="mt-3 border-t border-slate-100 pt-2 text-xs font-bold text-slate-800">{formatVnd(item.price)}</div>
              </button>
            )
          })}
        </div>
      </section>

      <section className="grid gap-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs md:grid-cols-[1fr_280px] md:p-6">
        <div className="space-y-4">
          <div>
            <label htmlFor="custom-topup-amount" className="block text-sm font-bold text-slate-900">Hoặc nhập số tiền tùy chỉnh</label>
            <p className="mt-1 text-xs text-slate-500">Tối thiểu 10.000 VNĐ; số tiền cần là bội số của 100 VNĐ.</p>
            <div className="mt-2 flex max-w-md items-center rounded-xl border border-slate-200 bg-slate-50 focus-within:border-[#1976D2] focus-within:bg-white">
              <input
                id="custom-topup-amount"
                type="number"
                inputMode="numeric"
                min={MIN_TOPUP_VND}
                step={XU_TO_VND}
                value={customAmount}
                onChange={(event) => { setCustomAmount(event.target.value); setSelectedPackageId(''); setError('') }}
                placeholder="Ví dụ: 150000"
                className="w-full rounded-xl bg-transparent px-3.5 py-3 text-sm outline-none"
              />
              <span className="px-3 text-xs font-semibold text-slate-400">VNĐ</span>
            </div>
          </div>
          <div aria-live="polite" className="rounded-xl bg-violet-50 px-4 py-3 text-sm text-slate-700">
            Số Xu dự kiến: <strong className="text-base text-[#7C4DFF]">{xuAmount > 0 ? xuAmount.toLocaleString('vi-VN') : 0} Xu</strong>
            {selectedPackage?.bonus > 0 && <span className="ml-1 text-xs text-emerald-700">(đã gồm Xu thưởng)</span>}
          </div>
          <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4">
            <p className="text-sm font-bold text-slate-900">Phương thức thanh toán</p>
            <p className="mt-1 text-sm font-semibold text-blue-700">Quét mã QR chuyển khoản qua SePay</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">Mỗi giao dịch có nội dung chuyển khoản riêng để hệ thống tự động xác nhận và cộng Xu.</p>
          </div>
        </div>

        <aside className="flex flex-col justify-between gap-4 rounded-2xl bg-slate-50 p-4">
          <div className="space-y-3 text-sm">
            <h2 className="font-bold text-slate-900">Tóm tắt giao dịch</h2>
            <div className="flex justify-between gap-3 text-slate-500"><span>Số tiền</span><strong className="text-right text-slate-900">{formatVnd(amountVnd)}</strong></div>
            <div className="flex justify-between gap-3 text-slate-500"><span>Xu nhận</span><strong className="text-right text-[#7C4DFF]">{xuAmount.toLocaleString('vi-VN')} Xu</strong></div>
            <div className="flex justify-between gap-3 text-slate-500"><span>Hình thức</span><strong className="text-right text-slate-900">QR SePay</strong></div>
          </div>
          <button
            type="button"
            onClick={handleCreateOrder}
            disabled={creating}
            className="w-full rounded-xl bg-[#1976D2] px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
          >
            {creating ? 'Đang tạo mã QR...' : 'Tạo mã QR thanh toán'}
          </button>
        </aside>
      </section>

      {activeOrder && (
        <section className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-[280px_1fr] md:p-6">
          <div className="flex min-h-[240px] items-center justify-center rounded-2xl bg-slate-50 p-3">
            {activeOrder.status === 'PENDING' && activeOrder.qrCodeUrl ? (
              <img src={activeOrder.qrCodeUrl} alt={`Mã QR chuyển khoản SePay cho giao dịch ${activeOrder.orderCode}`} className="max-h-72 w-full object-contain" />
            ) : activeOrder.status === 'PAID' ? (
              <div className="text-center text-emerald-700"><FiCheckCircle className="mx-auto h-12 w-12" /><p className="mt-2 font-bold">Nạp tiền thành công</p></div>
            ) : activeOrder.status === 'FAILED' ? (
              <div className="text-center text-rose-600"><FiXCircle className="mx-auto h-12 w-12" /><p className="mt-2 font-bold">Giao dịch không thành công</p></div>
            ) : <p className="text-sm text-slate-500">Đang xác nhận giao dịch...</p>}
          </div>
          <div className="flex flex-col justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">Thông tin chuyển khoản</p>
                  <p className="mt-1 text-xs text-slate-500">Quét QR trong ứng dụng ngân hàng và kiểm tra thông tin trước khi chuyển.</p>
                </div>
                <span className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${statusPresentation(activeOrder.status).style}`}>
                  {statusPresentation(activeOrder.status).label}
                </span>
              </div>
              <div className="mt-4 space-y-2 rounded-xl border border-slate-100 p-4 text-sm">
                <div className="flex justify-between gap-4"><span className="text-slate-500">Ngân hàng</span><strong className="text-right text-slate-800">{bank?.bankCode || 'Theo mã QR'}</strong></div>
                {bank?.accountName && <div className="flex justify-between gap-4"><span className="text-slate-500">Chủ tài khoản</span><strong className="text-right text-slate-800">{bank.accountName}</strong></div>}
                {bank?.accountNumber && <div className="flex items-center justify-between gap-3"><span className="text-slate-500">Số tài khoản</span><button type="button" onClick={() => copyValue('account', bank.accountNumber)} className="inline-flex items-center gap-1 font-bold text-slate-800 hover:text-blue-700">{bank.accountNumber}<FiCopy /></button></div>}
                <div className="flex justify-between gap-4"><span className="text-slate-500">Số tiền</span><strong className="text-right text-slate-900">{formatVnd(activeOrder.amountVnd)}</strong></div>
                <div className="flex items-center justify-between gap-3"><span className="text-slate-500">Nội dung chuyển khoản</span><button type="button" onClick={() => copyValue('content', activeOrder.transferContent || `SEVQR ${activeOrder.orderCode}`)} className="inline-flex items-center gap-1 font-mono font-bold text-[#1976D2] hover:text-blue-800">{activeOrder.transferContent || `SEVQR ${activeOrder.orderCode}`}<FiCopy /></button></div>
                <div className="flex justify-between gap-4 border-t border-slate-100 pt-2"><span className="text-slate-500">Xu sẽ nhận</span><strong className="text-right text-[#7C4DFF]">{Number(activeOrder.xuAmount).toLocaleString('vi-VN')} Xu</strong></div>
              </div>
              {copiedField && <p className="mt-2 text-xs font-medium text-emerald-700">Đã sao chép {copiedField === 'account' ? 'số tài khoản' : 'nội dung chuyển khoản'}.</p>}
              {activeOrder.status === 'PENDING' && <p className="mt-3 text-xs leading-5 text-slate-500">Xu sẽ được cộng tự động sau khi SePay xác nhận khoản chuyển. Vui lòng chuyển đúng số tiền và giữ nguyên nội dung có tiền tố <strong>SEVQR</strong> ở trên.</p>}
            </div>
            {activeOrder.status === 'PENDING' && (
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={handleCheckPayment} disabled={checking} className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-60">
                  {checking ? 'Đang kiểm tra...' : 'Kiểm tra trạng thái'}
                </button>
                <button type="button" onClick={handleCancelOrder} disabled={cancelling} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-60">
                  {cancelling ? 'Đang hủy...' : 'Hủy giao dịch'}
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-bold text-slate-900">Lịch sử giao dịch</h2>
            <p className="mt-0.5 text-xs text-slate-500">Lịch sử chỉ đọc gồm các lần nạp Xu và mua chương.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="transaction-month-filter" className="text-xs font-semibold text-slate-500">Lọc theo tháng</label>
            <select
              id="transaction-month-filter"
              value={monthFilter}
              onChange={(event) => setMonthFilter(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-[#1976D2]"
            >
              <option value="">Xem tất cả</option>
              {availableMonths.map((month) => <option key={month.value} value={month.value}>{month.label}</option>)}
            </select>
            <FiCheckCircle className="h-5 w-5 text-emerald-600" />
          </div>
        </div>
        {loadingHistory ? <p className="p-6 text-center text-sm text-slate-400">Đang tải lịch sử...</p> : transactions.length === 0 ? (
          <p className="p-6 text-center text-sm text-slate-400">Không có giao dịch nào trong kỳ đã chọn.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-400">
                <tr><th className="px-4 py-3">Mã giao dịch</th><th className="px-3 py-3">Loại giao dịch</th><th className="px-3 py-3">Số tiền</th><th className="px-3 py-3">Thời gian</th><th className="px-4 py-3">Trạng thái</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((transaction) => {
                  const status = statusPresentation(transaction.status)
                  const isIncoming = transaction.direction === 'IN'
                  return (
                    <tr key={transaction.id}>
                      <td className="px-4 py-3 font-mono font-semibold text-slate-700">{transaction.code}</td>
                      <td className="px-3 py-3 text-slate-600">
                        <div className="font-semibold">{transaction.typeLabel}</div>
                        {transaction.storyTitle && <div className="mt-0.5 max-w-[220px] truncate text-[10px] text-slate-400">{transaction.storyTitle} · {transaction.chapterTitle}</div>}
                      </td>
                      <td className={`px-3 py-3 font-bold ${isIncoming ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {isIncoming ? '+' : '-'}{Number(transaction.amount).toLocaleString('vi-VN')} Xu
                        {transaction.amountVnd && <div className="mt-0.5 text-[10px] font-medium text-slate-400">{formatVnd(transaction.amountVnd)}</div>}
                      </td>
                      <td className="px-3 py-3 text-slate-500">{new Date(transaction.createdAt).toLocaleString('vi-VN')}</td>
                      <td className="px-4 py-3"><span className={`rounded-lg border px-2 py-1 font-semibold ${status.style}`}>{status.label}</span></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="flex items-center gap-2 text-[11px] text-slate-400">
        <FiShield className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
        Xu chỉ được cộng sau khi máy chủ xác minh webhook SePay, mã giao dịch, tài khoản nhận và số tiền.
      </p>
    </div>
  )
}

export default Topup
