import { useEffect, useState } from 'react'
import { FiCheckCircle, FiDollarSign, FiShield } from 'react-icons/fi'
import {
  createReaderTopupOrder,
  getCurrentReader,
  getReaderTopupOrder,
  updateCurrentReader,
} from '../../services/reader.service'

const PACKAGES = [
  { id: 'p0', xu: 30, bonus: 0, price: 3000, label: 'Gói thử nghiệm' },
  { id: 'p1', xu: 500, bonus: 0, price: 50000 },
  { id: 'p2', xu: 1200, bonus: 100, price: 100000, popular: true },
  { id: 'p3', xu: 3000, bonus: 400, price: 250000 },
  { id: 'p4', xu: 6500, bonus: 1000, price: 500000 },
]

const Topup = () => {
  const [selectedPkg, setSelectedPkg] = useState(PACKAGES[1].id)
  const [walletBalance, setWalletBalance] = useState(() => Number(getCurrentReader()?.walletBalance || 0))
  const [order, setOrder] = useState(null)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')

  const pkg = PACKAGES.find((item) => item.id === selectedPkg) || PACKAGES[0]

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
    if (!order?.orderCode || order.status === 'PAID') return undefined

    let active = true
    let timer
    const checkPayment = async () => {
      try {
        const result = await getReaderTopupOrder(order.orderCode)
        if (!active) return

        if (typeof result.walletBalance === 'number') {
          setWalletBalance(result.walletBalance)
        }
        setOrder((current) => current ? {
          ...current,
          status: result.order.status,
          paidAt: result.order.paidAt,
        } : current)

        if (result.order.status === 'PAID') {
          if (typeof result.walletBalance === 'number') {
            updateCurrentReader({ walletBalance: result.walletBalance })
          }
          return
        }
      } catch {
        // Keep checking while the order is waiting for the bank webhook.
      }

      if (active) timer = window.setTimeout(checkPayment, 5000)
    }

    timer = window.setTimeout(checkPayment, 3000)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [order?.orderCode, order?.status])

  const handleCreateOrder = async () => {
    setCreating(true)
    setError('')
    try {
      const result = await createReaderTopupOrder(selectedPkg)
      setOrder({ ...result.order, bank: result.bank })
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tạo mã thanh toán. Vui lòng thử lại.')
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[#7C4DFF] mb-1">
          <FiDollarSign className="w-3.5 h-3.5" />
          <span>Ví Xu InkVerse</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Nạp Xu mở khóa chương</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Chọn gói Xu, quét mã QR và chuyển khoản qua ngân hàng. Xu sẽ vào ví sau khi SePay xác nhận thanh toán.
        </p>
        <p className="mt-3 inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2 text-sm font-semibold text-[#7C4DFF]">
          Số dư hiện tại: {walletBalance.toLocaleString('vi-VN')} Xu
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {PACKAGES.map((item) => {
          const active = item.id === selectedPkg
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedPkg(item.id)}
              className={`relative p-5 rounded-2xl border text-left transition-all cursor-pointer ${
                active
                  ? 'bg-blue-50/50 border-[#1976D2] ring-2 ring-blue-500/15'
                  : 'bg-white border-slate-200/80 hover:border-slate-300'
              }`}
            >
              {item.popular && (
                <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full bg-[#7C4DFF] text-white text-[10px] font-bold">
                  Phổ biến
                </span>
              )}
              <div className="text-xl font-bold text-[#1976D2]">
                {(item.xu + item.bonus).toLocaleString('vi-VN')} Xu
              </div>
              {item.bonus > 0 ? (
                <div className="text-[11px] font-semibold text-[#2E7D32] mt-0.5">
                  Đã gồm {item.xu.toLocaleString('vi-VN')} Xu + tặng {item.bonus.toLocaleString('vi-VN')} Xu
                </div>
              ) : (
                <div className="text-[11px] text-slate-400 mt-0.5">{item.label || 'Gói cơ bản'}</div>
              )}
              <div className="mt-4 pt-3 border-t border-slate-100 text-sm font-bold text-slate-900">
                {item.price.toLocaleString('vi-VN')} đ
              </div>
            </button>
          )
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
        <h2 className="text-base font-bold text-slate-900">Thanh toán chuyển khoản qua SePay</h2>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-slate-500">
            Nhận <strong className="text-[#7C4DFF] text-sm">{(pkg.xu + pkg.bonus).toLocaleString('vi-VN')} Xu</strong>
            {' '}khi chuyển đúng <strong className="text-slate-900 text-sm">{pkg.price.toLocaleString('vi-VN')} đ</strong>.
          </div>
          <button
            type="button"
            onClick={handleCreateOrder}
            disabled={creating}
            className="px-6 py-2.5 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors disabled:opacity-60"
          >
            {creating ? 'Đang tạo mã QR...' : 'Tạo mã QR thanh toán'}
          </button>
        </div>

        {error && <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

        {order && (
          <div className="border-t border-slate-100 pt-5">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <img
                src={order.qrCodeUrl}
                alt={`Mã QR thanh toán ${order.amountVnd.toLocaleString('vi-VN')} đồng`}
                className="w-56 h-56 rounded-xl border border-slate-200 bg-white object-contain"
              />
              <div className="space-y-3 text-sm">
                <p className="font-semibold text-slate-900">
                  {order.status === 'PAID'
                    ? 'Thanh toán thành công'
                    : order.status === 'PROCESSING'
                      ? 'Đã nhận thanh toán, đang cộng Xu'
                      : 'Đang chờ SePay xác nhận thanh toán'}
                </p>
                <p className="text-slate-600">Ngân hàng: <strong>{order.bank.bankCode}</strong></p>
                <p className="text-slate-600">Số tài khoản: <strong>{order.bank.accountNumber}</strong></p>
                {order.bank.accountName && <p className="text-slate-600">Chủ tài khoản: <strong>{order.bank.accountName}</strong></p>}
                <p className="text-slate-600">Số tiền: <strong>{order.amountVnd.toLocaleString('vi-VN')} đ</strong></p>
                <p className="text-slate-600">Nội dung chuyển khoản: <strong className="font-mono text-[#1976D2]">{order.orderCode}</strong></p>
                <p className="text-slate-600">Xu nhận: <strong className="text-[#7C4DFF]">{order.xuAmount.toLocaleString('vi-VN')} Xu</strong></p>
                {order.status === 'PAID' ? (
                  <p className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">
                    <FiCheckCircle /> Xu đã được cộng vào ví.
                  </p>
                ) : order.status === 'PENDING' ? (
                  <p className="max-w-lg rounded-xl bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
                    Nếu bạn đã chuyển khoản nhưng trạng thái chưa đổi, server chưa nhận được xác nhận hợp lệ từ SePay. Kiểm tra webhook URL công khai và nhật ký webhook trên SePay; sau khi sửa, có thể gửi lại giao dịch từ nhật ký.
                  </p>
                ) : (
                  <p className="text-xs text-slate-500">Trang sẽ tự cập nhật ví sau khi xử lý xong giao dịch.</p>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <FiShield className="w-3.5 h-3.5 text-[#2E7D32]" />
          <span>InkVerse chỉ cộng Xu sau khi webhook SePay xác nhận đúng mã đơn và số tiền đã nhận.</span>
        </div>
      </div>
    </div>
  )
}

export default Topup
