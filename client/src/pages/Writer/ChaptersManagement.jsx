import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ReviewNoteDialog from '../../components/writer/ReviewNoteDialog'
import {
  deleteWriterChapter,
  getWriterChapters,
  updateWriterChapterStatus,
} from '../../services/writer.service'

const STATUS_MAP = {
  0: { label: 'Bản nháp', style: 'bg-slate-100 text-slate-600 border-slate-200' },
  1: { label: 'Chờ duyệt', style: 'bg-amber-50 text-amber-700 border-amber-200' },
  2: { label: 'Đã xuất bản', style: 'bg-emerald-50 text-[#2E7D32] border-emerald-200' },
  3: { label: 'Từ chối', style: 'bg-rose-50 text-rose-600 border-rose-200' },
  4: { label: 'Đã ẩn', style: 'bg-slate-200 text-slate-700 border-slate-300' },
}

const ChaptersManagement = () => {
  const { storyId } = useParams()
  const [story, setStory] = useState(null)
  const [chapters, setChapters] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [statusFilter, setStatusFilter] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [actionLoadingId, setActionLoadingId] = useState(null)
  const [reviewNoteChapter, setReviewNoteChapter] = useState(null)

  const fetchChapters = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getWriterChapters(storyId, {
        status: statusFilter,
        search: searchInput,
      })
      setStory(data?.story || null)
      setChapters(Array.isArray(data?.chapters) ? data.chapters : [])
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Không thể tải danh sách chương.')
    } finally {
      setLoading(false)
    }
  }, [storyId, statusFilter, searchInput])

  useEffect(() => {
    fetchChapters()
  }, [fetchChapters])

  const handleStatusChange = async (chapterId, nextStatus) => {
    setActionLoadingId(chapterId)
    try {
      await updateWriterChapterStatus(storyId, chapterId, nextStatus)
      await fetchChapters()
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể cập nhật trạng thái chương.')
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleDelete = async (chapterId, chapterTitle) => {
    if (!window.confirm(`Bạn có chắc muốn xóa "${chapterTitle}"?`)) return
    setActionLoadingId(chapterId)
    try {
      await deleteWriterChapter(storyId, chapterId)
      await fetchChapters()
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể xóa chương.')
    } finally {
      setActionLoadingId(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link to="/writer/stories" className="text-xs font-semibold text-[#1976D2] hover:underline">
            ← Quay lại Quản lý truyện
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            Danh sách Chương {story?.title ? `— ${story.title}` : ''}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Quản lý thứ tự chương, nội dung, giá Xu và trạng thái kiểm duyệt từng chương
          </p>
        </div>

        <Link
          to={`/writer/stories/${storyId}/chapters/new`}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors whitespace-nowrap"
        >
          <span>+ Viết chương mới</span>
        </Link>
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

        <input
          type="search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Tìm theo tên chương..."
          className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 w-full sm:w-64 focus:bg-white focus:outline-none focus:border-[#1976D2]"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">Đang tải danh sách chương...</div>
        ) : error ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-rose-600">{error}</p>
            <button
              type="button"
              onClick={fetchChapters}
              className="px-4 py-2 rounded-xl bg-[#1976D2] text-white text-xs font-semibold cursor-pointer"
            >
              Thử lại
            </button>
          </div>
        ) : chapters.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-700">Truyện này chưa có chương nào</p>
            <p className="text-xs text-slate-400">Hãy viết chương đầu tiên để độc giả có thể theo dõi.</p>
            <Link
              to={`/writer/stories/${storyId}/chapters/new`}
              className="inline-block px-4 py-2 rounded-xl bg-[#1976D2] text-white text-xs font-semibold hover:bg-blue-700"
            >
              + Viết chương mới
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 px-4">Chương</th>
                  <th className="py-3.5 px-3">Số từ</th>
                  <th className="py-3.5 px-3">Giá đọc</th>
                  <th className="py-3.5 px-3">Trạng thái</th>
                  <th className="py-3.5 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {chapters.map((chapter) => {
                  const statusInfo = STATUS_MAP[chapter.status] || STATUS_MAP[0]
                  const isBusy = actionLoadingId === chapter._id
                  return (
                    <tr key={chapter._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">
                          Chương {chapter.chapterNumber}: {chapter.title}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 font-medium text-slate-600 whitespace-nowrap">
                        {Number(chapter.wordCount || 0).toLocaleString('vi-VN')} từ
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {chapter.isFree ? (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-[#2E7D32] font-semibold">
                            Miễn phí
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md bg-violet-50 text-[#7C4DFF] font-semibold">
                            {chapter.price} Xu
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <span className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${statusInfo.style}`}>
                            {statusInfo.label}
                          </span>
                          {chapter.status === 3 && (
                            <button
                              type="button"
                              onClick={() => setReviewNoteChapter(chapter)}
                              className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                            >
                              Xem lý do
                            </button>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {(chapter.status === 0 || chapter.status === 3) && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStatusChange(chapter._id, 1)}
                              className="px-2.5 py-1 rounded-lg bg-violet-50 hover:bg-violet-100 text-[#7C4DFF] font-semibold cursor-pointer disabled:opacity-50"
                            >
                              Gửi duyệt
                            </button>
                          )}
                          {chapter.status === 1 && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStatusChange(chapter._id, 0)}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer disabled:opacity-50"
                            >
                              Rút nháp
                            </button>
                          )}
                          {chapter.status === 2 && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStatusChange(chapter._id, 4)}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer disabled:opacity-50"
                            >
                              Ẩn
                            </button>
                          )}
                          {chapter.status === 4 && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStatusChange(chapter._id, 2)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#2E7D32] font-semibold cursor-pointer disabled:opacity-50"
                            >
                              Hiện lại
                            </button>
                          )}

                          {chapter.status === 1 || chapter.isLocked || story?.isLocked ? (
                            <button
                              type="button"
                              disabled
                              title={chapter.status === 1 ? 'Chương đang chờ duyệt nên chưa thể chỉnh sửa.' : 'Chương hoặc truyện đang bị Admin khóa.'}
                              className="cursor-not-allowed rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-400"
                            >
                              Sửa
                            </button>
                          ) : (
                            <Link
                              to={`/writer/stories/${storyId}/chapters/${chapter._id}/edit`}
                              className="rounded-lg bg-blue-50 px-2.5 py-1 font-semibold text-[#1976D2] hover:bg-blue-100"
                            >
                              Sửa
                            </Link>
                          )}

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(chapter._id, `Chương ${chapter.chapterNumber}: ${chapter.title}`)}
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

      {reviewNoteChapter && (
        <ReviewNoteDialog
          title={`Lý do từ chối chương ${reviewNoteChapter.chapterNumber}: ${reviewNoteChapter.title}`}
          reason={reviewNoteChapter.reviewNote}
          onClose={() => setReviewNoteChapter(null)}
        />
      )}
    </div>
  )
}

export default ChaptersManagement
