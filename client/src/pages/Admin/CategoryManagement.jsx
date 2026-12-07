import { useCallback, useEffect, useState } from 'react'
import {
  createAdminCategory,
  deleteAdminCategory,
  getAdminCategories,
  toggleAdminCategoryStatus,
  updateAdminCategory,
} from '../../services/admin.service'

const CategoryManagement = () => {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [activeFilter, setActiveFilter] = useState('')
  const [busyId, setBusyId] = useState(null)

  // Modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [isActive, setIsActive] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const fetchCategories = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (searchInput.trim()) params.search = searchInput.trim()
      if (activeFilter !== '') params.isActive = activeFilter
      const res = await getAdminCategories(params)
      setCategories(Array.isArray(res?.categories) ? res.categories : [])
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Không thể tải danh sách thể loại.')
    } finally {
      setLoading(false)
    }
  }, [searchInput, activeFilter])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  const openCreateModal = () => {
    setEditingCategory(null)
    setName('')
    setDescription('')
    setIsActive(true)
    setModalOpen(true)
  }

  const openEditModal = (cat) => {
    setEditingCategory(cat)
    setName(cat.name || '')
    setDescription(cat.description || '')
    setIsActive(Boolean(cat.isActive))
    setModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setSubmitting(true)
    try {
      const payload = {
        name: name.trim(),
        description: description.trim() || null,
        isActive,
      }
      if (editingCategory) {
        await updateAdminCategory(editingCategory._id, payload)
      } else {
        await createAdminCategory(payload)
      }
      setModalOpen(false)
      await fetchCategories()
    } catch (err) {
      alert(err.response?.data?.message || 'Lưu thể loại thất bại.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleStatus = async (cat) => {
    setBusyId(cat._id)
    try {
      await toggleAdminCategoryStatus(cat._id, !cat.isActive)
      await fetchCategories()
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể cập nhật trạng thái.')
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (cat) => {
    if (!window.confirm(`Bạn có chắc muốn xóa thể loại "${cat.name}"?`)) return
    setBusyId(cat._id)
    try {
      await deleteAdminCategory(cat._id)
      await fetchCategories()
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể xóa thể loại.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Quản lý Thể loại</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Thêm, chỉnh sửa, ẩn/hiện và quản lý các thể loại truyện trên hệ thống
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          + Thêm thể loại
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { value: '', label: 'Tất cả' },
            { value: 'true', label: 'Đang hiển thị' },
            { value: 'false', label: 'Đang ẩn' },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveFilter(tab.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeFilter === tab.value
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
          placeholder="Tìm theo tên thể loại..."
          className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 w-full sm:w-64 focus:bg-white focus:outline-none focus:border-[#1976D2]"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">Đang tải danh sách thể loại...</div>
        ) : error ? (
          <div className="p-8 text-center text-sm font-semibold text-rose-600">{error}</div>
        ) : categories.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">Chưa có thể loại nào.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 px-4">Tên thể loại</th>
                  <th className="py-3.5 px-3">Slug</th>
                  <th className="py-3.5 px-3">Mô tả</th>
                  <th className="py-3.5 px-3">Số truyện</th>
                  <th className="py-3.5 px-3">Trạng thái</th>
                  <th className="py-3.5 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {categories.map((cat) => {
                  const isBusy = busyId === cat._id
                  return (
                    <tr key={cat._id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-4 font-bold text-slate-900">{cat.name}</td>
                      <td className="py-3.5 px-3 text-slate-500">/{cat.slug}</td>
                      <td className="py-3.5 px-3 text-slate-500 max-w-xs truncate">
                        {cat.description || '—'}
                      </td>
                      <td className="py-3.5 px-3 font-semibold text-[#1976D2]">
                        {cat.storyCount || 0} truyện
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
                            cat.isActive
                              ? 'bg-emerald-50 text-[#2E7D32] border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border-slate-200'
                          }`}
                        >
                          {cat.isActive ? 'Đang hiển thị' : 'Đang ẩn'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleStatus(cat)}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                          >
                            {cat.isActive ? 'Ẩn' : 'Hiện'}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(cat)}
                            className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#1976D2] font-semibold cursor-pointer"
                          >
                            Sửa
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(cat)}
                            className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold cursor-pointer"
                          >
                            Xóa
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

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {editingCategory ? 'Chỉnh sửa thể loại' : 'Thêm thể loại mới'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tên thể loại <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="VD: Tiên Hiệp"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#1976D2] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Mô tả</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Mô tả ngắn về thể loại..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#1976D2] text-sm"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded border-slate-300 text-[#1976D2]"
                />
                <span>Hiển thị thể loại này trên hệ thống</span>
              </label>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Đang lưu...' : 'Lưu lại'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default CategoryManagement
