import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ReviewNoteDialog from '../../components/writer/ReviewNoteDialog'
import {
  deleteWriterStory,
  getWriterStories,
  updateWriterStoryStatus,
} from '../../services/writer.service'

const STATUS_MAP = {
  0: { label: 'Bản nháp', style: 'bg-slate-100 text-slate-600 border-slate-200' },
  1: { label: 'Chờ duyệt', style: 'bg-amber-50 text-amber-700 border-amber-200' },
  2: { label: 'Đã xuất bản', style: 'bg-emerald-50 text-[#2E7D32] border-emerald-200' },
  3: { label: 'Từ chối', style: 'bg-rose-50 text-rose-600 border-rose-200' },
  4: { label: 'Đã ẩn', style: 'bg-slate-200 text-slate-700 border-slate-300' },
}

const StoriesManagement = () => {
  const [stories, setStories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [needsAuth, setNeedsAuth] = useState(false)

  const [statusFilter, setStatusFilter] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [actionLoadingId, setActionLoadingId] = useState(null)
  const [reviewNoteStory, setReviewNoteStory] = useState(null)

  const fetchStories = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getWriterStories({
        status: statusFilter,
        search: searchInput,
      })
      setNeedsAuth(false)
      setStories(Array.isArray(data?.stories) ? data.stories : [])
    } catch (err) {
      if (err.response?.status === 401) {
        setNeedsAuth(true)
        setError(err.response?.data?.message || 'Vui lòng đăng nhập tài khoản Tác giả.')
      } else {
        setError(err.response?.data?.message || err.message || 'Không thể tải danh sách truyện.')
      }
    } finally {
      setLoading(false)
    }
  }, [statusFilter, searchInput])

  useEffect(() => {
    fetchStories()
  }, [fetchStories])

  const handleStatusChange = async (storyId, nextStatus) => {
    setActionLoadingId(storyId)
    try {
      await updateWriterStoryStatus(storyId, nextStatus)
      await fetchStories()
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể cập nhật trạng thái.')
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleDelete = async (storyId, title) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa truyện "${title}" và toàn bộ chương liên quan?`)) {
      return
    }
    setActionLoadingId(storyId)
    try {
      await deleteWriterStory(storyId)
      await fetchStories()
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể xóa truyện.')
    } finally {
      setActionLoadingId(null)
    }
  }

  const stats = {
    total: stories.length,
    approved: stories.filter((s) => s.status === 2).length,
    pending: stories.filter((s) => s.status === 1).length,
    draft: stories.filter((s) => s.status === 0).length,
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Quản lý Truyện</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Tạo mới, chỉnh sửa nội dung và theo dõi trạng thái kiểm duyệt tác phẩm của bạn
          </p>
        </div>

        <Link
          to="/writer/stories/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
        >
          <span>+ Thêm truyện mới</span>
        </Link>
      </div>

      {/* Auth Warning */}
      {needsAuth && (
        <div className="bg-white rounded-2xl border border-amber-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Phiên làm việc Writer chưa được xác thực</h2>
            <p className="text-xs text-slate-500 mt-0.5">{error}</p>
          </div>
          <Link
            to="/writer/login"
            className="px-4 py-2 rounded-xl bg-[#7C4DFF] hover:bg-violet-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Đăng nhập Writer →
          </Link>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Tổng tác phẩm', value: stats.total, color: 'text-[#1976D2]' },
          { label: 'Đã xuất bản', value: stats.approved, color: 'text-[#2E7D32]' },
          { label: 'Chờ duyệt', value: stats.pending, color: 'text-amber-600' },
          { label: 'Bản nháp', value: stats.draft, color: 'text-slate-600' },
        ].map((item) => (
          <div key={item.label} className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
            <p className="text-xs font-medium text-slate-400">{item.label}</p>
            <p className={`text-2xl font-bold mt-1 ${item.color}`}>{item.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { value: '', label: 'Tất cả' },
            { value: '0', label: 'Bản nháp' },
            { value: '1', label: 'Chờ duyệt' },
            { value: '2', label: 'Đã xuất bản' },
            { value: '3', label: 'Từ chối' },
            { value: '4', label: 'Đã ẩn' },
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

        <div className="flex items-center gap-2">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Tìm theo tên truyện..."
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 w-full sm:w-64 focus:bg-white focus:outline-none focus:border-[#1976D2]"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">Đang tải danh sách truyện...</div>
        ) : error && !needsAuth ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-rose-600">{error}</p>
            <button
              type="button"
              onClick={fetchStories}
              className="px-4 py-2 rounded-xl bg-[#1976D2] text-white text-xs font-semibold cursor-pointer"
            >
              Thử lại
            </button>
          </div>
        ) : stories.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-700">Chưa có tác phẩm nào</p>
            <p className="text-xs text-slate-400">Hãy bắt đầu sáng tác bộ truyện đầu tiên của bạn ngay hôm nay.</p>
            <Link
              to="/writer/stories/new"
              className="inline-block px-4 py-2 rounded-xl bg-[#1976D2] text-white text-xs font-semibold hover:bg-blue-700"
            >
              + Thêm truyện mới
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 px-4">Truyện</th>
                  <th className="py-3.5 px-3">Thể loại</th>
                  <th className="py-3.5 px-3">Số chương</th>
                  <th className="py-3.5 px-3">Loại</th>
                  <th className="py-3.5 px-3">Trạng thái</th>
                  <th className="py-3.5 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {stories.map((story) => {
                  const statusInfo = STATUS_MAP[story.status] || STATUS_MAP[0]
                  const isBusy = actionLoadingId === story._id
                  return (
                    <tr key={story._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {story.coverImage ? (
                            <img
                              src={story.coverImage}
                              alt={story.title}
                              className="w-10 h-13 object-cover rounded-lg border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-13 rounded-lg bg-gradient-to-br from-[#1976D2] to-[#7C4DFF] shrink-0" />
                          )}
                          <div className="min-w-0 max-w-xs">
                            <div className="font-bold text-slate-900 truncate">{story.title}</div>
                            <div className="text-[11px] text-slate-400 truncate">/{story.slug}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="flex flex-wrap gap-1 max-w-[160px]">
                          {story.categories?.length > 0 ? (
                            story.categories.map((cat) => (
                              <span
                                key={cat._id}
                                className="px-2 py-0.5 rounded-md bg-blue-50 text-[#1976D2] text-[10px] font-semibold"
                              >
                                {cat.name}
                              </span>
                            ))
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 font-semibold text-slate-700 whitespace-nowrap">
                        {story.chapterCount || 0} chương
                        {story.isCompleted && (
                          <span className="ml-1.5 text-[10px] text-[#2E7D32] font-bold">(Full)</span>
                        )}
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {story.accessType === 'PAID' ? (
                          <span className="px-2 py-0.5 rounded-md bg-violet-50 text-[#7C4DFF] font-semibold">
                            VIP • {story.price} Xu
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-[#2E7D32] font-semibold">
                            Miễn phí
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <span className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${statusInfo.style}`}>
                            {statusInfo.label}
                          </span>
                          {story.status === 3 && (
                            <button
                              type="button"
                              onClick={() => setReviewNoteStory(story)}
                              className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                            >
                              Xem lý do
                            </button>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={`/writer/stories/${story._id}/chapters`}
                            className="px-2.5 py-1 rounded-lg bg-violet-50 hover:bg-violet-100 text-[#7C4DFF] font-semibold"
                          >
                            Chương
                          </Link>
                          {(story.status === 0 || story.status === 3) && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStatusChange(story._id, 1)}
                              className="px-2.5 py-1 rounded-lg bg-violet-50 hover:bg-violet-100 text-[#7C4DFF] font-semibold cursor-pointer disabled:opacity-50"
                            >
                              Gửi duyệt
                            </button>
                          )}
                          {story.status === 1 && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStatusChange(story._id, 0)}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer disabled:opacity-50"
                            >
                              Rút nháp
                            </button>
                          )}
                          {story.status === 2 && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStatusChange(story._id, 4)}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer disabled:opacity-50"
                            >
                              Ẩn
                            </button>
                          )}
                          {story.status === 4 && !story.isLocked && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStatusChange(story._id, 2)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#2E7D32] font-semibold cursor-pointer disabled:opacity-50"
                            >
                              Hiện lại
                            </button>
                          )}
                          {story.isLocked && (
                            <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 font-semibold">Admin đã khóa</span>
                          )}

                          {story.isLocked || story.status === 1 ? (
                            <button
                              type="button"
                              disabled
                              title={story.status === 1 ? 'Truyện đang chờ duyệt nên chưa thể chỉnh sửa.' : 'Truyện đang bị Admin khóa.'}
                              className="cursor-not-allowed rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-400"
                            >
                              Sửa
                            </button>
                          ) : (
                            <Link
                              to={`/writer/stories/${story._id}/edit`}
                              className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#1976D2] font-semibold"
                            >Sửa</Link>
                          )}

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(story._id, story.title)}
                            className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold cursor-pointer disabled:opacity-50"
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

      {reviewNoteStory && (
        <ReviewNoteDialog
          title={`Lý do từ chối truyện: ${reviewNoteStory.title}`}
          reason={reviewNoteStory.reviewNote}
          onClose={() => setReviewNoteStory(null)}
        />
      )}
    </div>
  )
}

export default StoriesManagement
