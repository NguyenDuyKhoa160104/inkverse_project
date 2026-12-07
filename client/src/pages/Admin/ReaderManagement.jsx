import { useCallback, useEffect, useState } from 'react'
import { getAdminReaders, updateAdminReaderStatus, getCurrentAdmin } from '../../services/admin.service'
import AccountLockDialog from '../../components/admin/AccountLockDialog'
import AccountRoleDialog from '../../components/admin/AccountRoleDialog'

const READER_STATUS = {
  0: { label: 'Bị khóa', style: 'bg-rose-50 text-rose-600 border-rose-200' },
  1: { label: 'Đang hoạt động', style: 'bg-emerald-50 text-[#2E7D32] border-emerald-200' },
}

const ReaderManagement = () => {
  const [readers, setReaders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [readerToLock, setReaderToLock] = useState(null)
  const [readerForRole, setReaderForRole] = useState(null)
  const currentAdmin = getCurrentAdmin()
  const isSuperAdmin = currentAdmin?.role === 2 || currentAdmin?.role === '2'

  const fetchReaders = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (statusFilter !== '') params.isActive = statusFilter
      if (searchInput.trim()) params.search = searchInput.trim()
      const res = await getAdminReaders(params)
      setReaders(Array.isArray(res?.readers) ? res.readers : [])
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Không thể tải danh sách độc giả.')
    } finally {
      setLoading(false)
    }
  }, [statusFilter, searchInput])

  useEffect(() => {
    fetchReaders()
  }, [fetchReaders])

  const handleToggleLock = async (reader) => {
    const isCurrentlyActive = reader.isActive === 1
    if (isCurrentlyActive) {
      setReaderToLock(reader)
      return
    }

    setBusyId(reader._id)
    try {
      await updateAdminReaderStatus(reader._id, {
        isActive: 1,
      })
      await fetchReaders()
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể cập nhật trạng thái độc giả.')
    } finally {
      setBusyId(null)
    }
  }

  const handleConfirmLock = async ({ duration, banReason }) => {
    if (!readerToLock) return
    setBusyId(readerToLock._id)
    try {
      await updateAdminReaderStatus(readerToLock._id, {
        isActive: 0,
        duration,
        banReason,
      })
      setReaderToLock(null)
      await fetchReaders()
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể khóa tài khoản độc giả.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Quản lý Độc giả</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Xem danh sách độc giả, số dư ví Xu và quản lý khóa/mở khóa tài khoản
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { value: '', label: 'Tất cả' },
            { value: '1', label: 'Đang hoạt động' },
            { value: '0', label: 'Bị khóa' },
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
          placeholder="Tìm theo họ tên hoặc email..."
          className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 w-full sm:w-64 focus:bg-white focus:outline-none focus:border-[#1976D2]"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">Đang tải danh sách độc giả...</div>
        ) : error ? (
          <div className="p-8 text-center text-sm font-semibold text-rose-600">{error}</div>
        ) : readers.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">Không tìm thấy độc giả nào.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 px-4">Độc giả</th>
                  <th className="py-3.5 px-3">Email</th>
                  <th className="py-3.5 px-3">Số dư ví</th>
                  <th className="py-3.5 px-3">Trạng thái</th>
                  <th className="py-3.5 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {readers.map((reader) => {
                  const st = reader.isActive !== 1 && reader.banReason && !reader.banUntil
                    ? { label: 'Bị khóa vĩnh viễn', style: 'bg-rose-50 text-rose-600 border-rose-200' }
                    : READER_STATUS[reader.isActive] || READER_STATUS[0]
                  const isBusy = busyId === reader._id
                  return (
                    <tr key={reader._id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {reader.avatarUrl ? (
                            <img
                              src={reader.avatarUrl}
                              alt={reader.fullName}
                              className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-[#1976D2] text-white flex items-center justify-center font-bold shrink-0">
                              {(reader.fullName || 'R').charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900">{reader.fullName}</div>
                            {reader.banReason && (
                              <div className="text-[11px] text-rose-500 truncate max-w-[220px]">
                                Lý do khóa: {reader.banReason}
                              </div>
                            )}
                            {reader.banUntil && (
                              <div className="text-[11px] text-slate-400">
                                Mở khóa: {new Date(reader.banUntil).toLocaleString('vi-VN')}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-slate-600">{reader.email}</td>
                      <td className="py-3.5 px-3 font-semibold text-[#7C4DFF]">
                        {Number(reader.walletBalance || 0).toLocaleString('vi-VN')} Xu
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
                            onClick={() => setReaderForRole({ ...reader, name: reader.fullName, role: reader.accountRole || 'reader' })}
                            className="mr-1.5 rounded-lg bg-blue-50 px-2.5 py-1.5 font-semibold text-[#1976D2] hover:bg-blue-100"
                          >
                            Phân quyền
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleLock(reader)}
                          className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer transition-colors ${
                            reader.isActive === 1
                              ? 'bg-rose-50 hover:bg-rose-100 text-rose-600'
                              : 'bg-emerald-50 hover:bg-emerald-100 text-[#2E7D32]'
                          }`}
                        >
                          {reader.isActive === 1 ? 'Khóa tài khoản' : 'Mở khóa'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {readerToLock && (
        <AccountLockDialog
          accountName={readerToLock.fullName}
          isSubmitting={busyId === readerToLock._id}
          onCancel={() => setReaderToLock(null)}
          onConfirm={handleConfirmLock}
        />
      )}
      {readerForRole && (
        <AccountRoleDialog
          account={readerForRole}
          onClose={() => setReaderForRole(null)}
          onUpdated={fetchReaders}
        />
      )}
    </div>
  )
}

export default ReaderManagement
