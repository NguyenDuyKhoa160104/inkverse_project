import { useCallback, useEffect, useMemo, useState } from 'react'
import { getAdminAccounts, getCurrentAdmin } from '../../services/admin.service'
import AccountRoleDialog from '../../components/admin/AccountRoleDialog'

const AccountRoleManagement = () => {
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [selectedAccount, setSelectedAccount] = useState(null)
  const currentAdmin = getCurrentAdmin()

  const fetchAccounts = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await getAdminAccounts()
      setAccounts(Array.isArray(response?.accounts) ? response.accounts : [])
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Không thể tải danh sách tài khoản.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAccounts() }, [fetchAccounts])

  const visibleAccounts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('vi')
    if (!query) return accounts
    return accounts.filter((account) => `${account.name} ${account.email}`.toLocaleLowerCase('vi').includes(query))
  }, [accounts, search])

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Phân quyền tài khoản</h1>
        <p className="mt-1 text-sm text-slate-500">Quản lý vai trò Độc giả, Tác giả và Người quản lý.</p>
      </header>

      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
        <p className="text-sm font-medium text-slate-600">{accounts.length} tài khoản</p>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Tìm theo tên hoặc email..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-[#1976D2] focus:bg-white sm:max-w-xs"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        {loading ? <div className="p-8 text-center text-sm text-slate-400">Đang tải tài khoản...</div> :
          error ? <div role="alert" className="p-8 text-center text-sm font-semibold text-rose-600">{error}</div> :
            visibleAccounts.length === 0 ? <div className="p-8 text-center text-sm text-slate-400">Không tìm thấy tài khoản nào.</div> : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-200/70 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      <th className="px-4 py-3.5">Tài khoản</th>
                      <th className="px-3 py-3.5">Email</th>
                      <th className="px-3 py-3.5">Vai trò</th>
                      <th className="px-4 py-3.5 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {visibleAccounts.map((account) => {
                      const isSelfSuperAdmin = (currentAdmin?.role === 2 || currentAdmin?.role === '2') && String(currentAdmin?._id) === String(account._id)
                      return (
                        <tr key={`${account.accountType}-${account._id}`} className="hover:bg-slate-50/60">
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-3">
                              {account.avatarUrl ? <img src={account.avatarUrl} alt="" className="h-9 w-9 rounded-full border border-slate-200 object-cover" /> :
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 font-bold text-[#1976D2]">{(account.name || account.email || '?').charAt(0).toUpperCase()}</div>}
                              <div>
                                <div className="font-semibold text-slate-900">{account.name}</div>
                                {isSelfSuperAdmin && <div className="text-[11px] font-medium text-violet-600">Tài khoản Super Admin của bạn</div>}
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3.5 text-slate-600">{account.email}</td>
                          <td className="px-3 py-3.5">
                            <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700">{account.roleLabel}</span>
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <button type="button" onClick={() => setSelectedAccount(account)} className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#1976D2] transition-colors hover:bg-blue-100">
                              Phân quyền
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

      {selectedAccount && <AccountRoleDialog account={selectedAccount} onClose={() => setSelectedAccount(null)} onUpdated={fetchAccounts} />}
    </div>
  )
}

export default AccountRoleManagement
