import { useCallback, useEffect, useState } from 'react'
import { getAdminWriters, updateAdminWriterStatus, getCurrentAdmin } from '../../services/admin.service'
import AccountLockDialog from '../../components/admin/AccountLockDialog'
import AccountRoleDialog from '../../components/admin/AccountRoleDialog'

const WRITER_STATUS = {
  0: { label: 'Bị khóa', style: 'bg-amber-50 text-amber-700 border-amber-200' },
  1: { label: 'Đang hoạt động', style: 'bg-emerald-50 text-[#2E7D32] border-emerald-200' },
  2: { label: 'Bị khóa vĩnh viễn', style: 'bg-rose-50 text-rose-600 border-rose-200' },
}

const WriterManagement = () => {
  const [writers, setWriters] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [writerToLock, setWriterToLock] = useState(null)
  const [writerForRole, setWriterForRole] = useState(null)
  const currentAdmin = getCurrentAdmin()
  const isSuperAdmin = currentAdmin?.role === 2 || currentAdmin?.role === '2'

  const fetchWriters = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (statusFilter !== '') params.isActive = statusFilter
      if (searchInput.trim()) params.search = searchInput.trim()
      const res = await getAdminWriters(params)
      setWriters(Array.isArray(res?.writers) ? res.writers : [])
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Không thể tải danh sách tác giả.')
    } finally {
      setLoading(false)
    }
  }, [statusFilter, searchInput])

  useEffect(() => {
    fetchWriters()
  }, [fetchWriters])

  const handleToggleLock = async (writer) => {
    if (writer.isActive === 1) {
      setWriterToLock(writer)
      return
    }

    setBusyId(writer._id)
    try {
      await updateAdminWriterStatus(writer._id, { isActive: 1 })
      await fetchWriters()
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể cập nhật trạng thái tác giả.')
    } finally {
      setBusyId(null)
    }
  }

  const handleConfirmLock = async ({ duration, banReason }) => {
    if (!writerToLock) return
    setBusyId(writerToLock._id)
    try {
      await updateAdminWriterStatus(writerToLock._id, {
        isActive: 0,
        duration,
        banReason,
      })
      setWriterToLock(null)
      await fetchWriters()
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể khóa tài khoản tác giả.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Quản lý Tác giả</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Theo dõi danh sách tác giả, số lượng tác phẩm, doanh thu và trạng thái hoạt động
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { value: '', label: 'Tất cả' },
            { value: '1', label: 'Đang hoạt động' },
            { value: '0', label: 'Bị khóa' },
            { value: '2', label: 'Bị khóa vĩnh viễn' },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === tab.value
                  ? 'bg-[#1976D2] text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Tìm theo bút danh hoặc email..."
          className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 w-full sm:w-64 focus:bg-white focus:outline-none focus:border-[#1976D2]"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">Đang tải danh sách tác giả...</div>
        ) : error ? (
          <div className="p-8 text-center text-sm font-semibold text-rose-600">{error}</div>
        ) : writers.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">Không tìm thấy tác giả nào.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 px-4">Tác giả</th>
                  <th className="py-3.5 px-3">Email</th>
                  <th className="py-3.5 px-3">Số tác phẩm</th>
                  <th className="py-3.5 px-3">Số dư doanh thu</th>
                  <th className="py-3.5 px-3">Trạng thái</th>
                  <th className="py-3.5 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {writers.map((writer) => {
                  const st = WRITER_STATUS[writer.isActive] || WRITER_STATUS[0]
                  const isBusy = busyId === writer._id
                  return (
                    <tr key={writer._id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {writer.avatarUrl ? (
                            <img
                              src={writer.avatarUrl}
                              alt={writer.penName}
                              className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-[#7C4DFF] text-white flex items-center justify-center font-bold shrink-0">
                              {(writer.penName || 'W').charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900">{writer.penName}</div>
                            <div className="text-[11px] text-slate-400 truncate max-w-[200px]">
                              {writer.bio || 'Chưa có tiểu sử'}
                            </div>
                            {writer.banReason && (
                              <div className="mt-0.5 max-w-[240px] truncate text-[11px] text-rose-500">
                                Lý do khóa: {writer.banReason}
                              </div>
                            )}
                            {writer.banUntil && (
                              <div className="text-[11px] text-slate-400">
                                Mở khóa: {new Date(writer.banUntil).toLocaleString('vi-VN')}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-slate-600">{writer.email}</td>
                      <td className="py-3.5 px-3 font-semibold text-[#1976D2]">
                        {writer.storyCount || 0} truyện
                      </td>
                      <td className="py-3.5 px-3 font-semibold text-slate-800">
                        {Number(writer.revenueBalance || 0).toLocaleString('vi-VN')} đ
                      </td>
                      <td className="py-3.5 px-3">
                        <span className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${st.style}`}>
                          {st.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {isSuperAdmin && (
                          <button
                            type="button"
                            onClick={() => setWriterForRole({ ...writer, name: writer.penName, role: writer.accountRole || 'writer' })}
                            className="mr-1.5 rounded-lg bg-blue-50 px-2.5 py-1.5 font-semibold text-[#1976D2] hover:bg-blue-100"
                          >
                            Phân quyền
                          </button>
                        )}
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleLock(writer)}
                            className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer disabled:opacity-50 ${
                              writer.isActive === 1
                                ? 'bg-rose-50 hover:bg-rose-100 text-rose-600'
                                : 'bg-emerald-50 hover:bg-emerald-100 text-[#2E7D32]'
                            }`}
                          >
                            {writer.isActive === 1 ? 'Khóa tài khoản' : 'Mở khóa'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {writerToLock && (
        <AccountLockDialog
          accountName={writerToLock.penName}
          isSubmitting={busyId === writerToLock._id}
          onCancel={() => setWriterToLock(null)}
          onConfirm={handleConfirmLock}
        />
      )}
      {writerForRole && (
        <AccountRoleDialog
          account={writerForRole}
          onClose={() => setWriterForRole(null)}
          onUpdated={fetchWriters}
        />
      )}
    </div>
  )
}

export default WriterManagement
