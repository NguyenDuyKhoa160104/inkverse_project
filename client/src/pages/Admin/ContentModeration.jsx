import { useCallback, useEffect, useState } from 'react'
import {
  getAdminChapterDetail,
  getAdminChapters,
  getAllStoriesAdmin,
  lockAdminChapter,
  lockAdminStory,
  reviewAdminChapter,
  reviewAdminStory,
} from '../../services/admin.service'

const STATUS_MAP = {
  0: { label: 'Bản nháp', style: 'bg-slate-100 text-slate-600 border-slate-200' },
  1: { label: 'Chờ duyệt', style: 'bg-amber-50 text-amber-700 border-amber-200' },
  2: { label: 'Đã duyệt', style: 'bg-emerald-50 text-[#2E7D32] border-emerald-200' },
  3: { label: 'Từ chối', style: 'bg-rose-50 text-rose-600 border-rose-200' },
  4: { label: 'Đã khóa/ẩn', style: 'bg-slate-200 text-slate-700 border-slate-300' },
}

const ContentModeration = ({ defaultTab = 'chapters' }) => {
  const [reviewMethod, setReviewMethod] = useState('manual') // 'manual' | 'ai'
  const [activeTab, setActiveTab] = useState(defaultTab)
  const [statusFilter, setStatusFilter] = useState('1') // Default to Pending
  const [searchInput, setSearchInput] = useState('')

  const [stories, setStories] = useState([])
  const [chapters, setChapters] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  // Chapter preview modal state
  const [previewChapter, setPreviewChapter] = useState(null)
  const [previewLoading, setPreviewLoading] = useState(false)

  useEffect(() => {
    setActiveTab(defaultTab)
  }, [defaultTab])

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (statusFilter !== '') params.status = statusFilter
      if (searchInput.trim()) params.search = searchInput.trim()

      if (activeTab === 'stories') {
        const res = await getAllStoriesAdmin(params)
        setStories(Array.isArray(res?.stories) ? res.stories : [])
      } else {
        const res = await getAdminChapters(params)
        setChapters(Array.isArray(res?.chapters) ? res.chapters : [])
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Không thể tải dữ liệu kiểm duyệt.')
    } finally {
      setLoading(false)
    }
  }, [activeTab, statusFilter, searchInput])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleReviewStory = async (storyId, decision) => {
    let note = ''
    if (decision === 'reject') {
      const input = window.prompt('Nhập lý do từ chối truyện:')
      if (input === null) return
      if (!input.trim()) {
        alert('Vui lòng nhập lý do từ chối.')
        return
      }
      note = input.trim()
    }
    setBusyId(storyId)
    try {
      await reviewAdminStory(storyId, { decision, note })
      await fetchData()
    } catch (err) {
      alert(err.response?.data?.message || 'Thao tác duyệt truyện thất bại.')
    } finally {
      setBusyId(null)
    }
  }

  const handleLockStory = async (storyId, locked) => {
    setBusyId(storyId)
    try {
      await lockAdminStory(storyId, locked)
      await fetchData()
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể cập nhật khóa truyện.')
    } finally {
      setBusyId(null)
    }
  }

  const handleReviewChapter = async (storyId, chapterId, decision) => {
    let note = ''
    if (decision === 'reject') {
      const input = window.prompt('Nhập lý do từ chối chương:')
      if (input === null) return
      if (!input.trim()) {
        alert('Vui lòng nhập lý do từ chối.')
        return
      }
      note = input.trim()
    }
    setBusyId(chapterId)
    try {
      await reviewAdminChapter(storyId, chapterId, { decision, note })
      setPreviewChapter(null)
      await fetchData()
    } catch (err) {
      alert(err.response?.data?.message || 'Thao tác duyệt chương thất bại.')
    } finally {
      setBusyId(null)
    }
  }

  const handleLockChapter = async (storyId, chapterId, locked) => {
    setBusyId(chapterId)
    try {
      await lockAdminChapter(storyId, chapterId, locked)
      await fetchData()
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể cập nhật khóa chương.')
    } finally {
      setBusyId(null)
    }
  }

  const openChapterPreview = async (storyId, chapterId) => {
    setPreviewLoading(true)
    try {
      const res = await getAdminChapterDetail(storyId, chapterId)
      setPreviewChapter(res?.chapter || null)
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể tải nội dung chương.')
    } finally {
      setPreviewLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Kiểm duyệt Truyện &amp; Chương
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Xem xét, phê duyệt, từ chối hoặc khóa các tác phẩm và chương truyện gửi lên hệ thống
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200/80 shadow-xs">
            <button
              type="button"
              onClick={() => setReviewMethod('manual')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                reviewMethod === 'manual' ? 'bg-[#1976D2] text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Duyệt thủ công
            </button>
            <button
              type="button"
              onClick={() => setReviewMethod('ai')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                reviewMethod === 'ai' ? 'bg-[#7C4DFF] text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>⚡ Duyệt bằng AI</span>
              <span className="px-1.5 py-0.5 text-[9px] rounded bg-violet-100 text-[#7C4DFF]">
                Sắp có
              </span>
            </button>
          </div>

          {reviewMethod === 'manual' && (
            <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200/80 shadow-xs">
              <button
                type="button"
                onClick={() => setActiveTab('chapters')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'chapters' ? 'bg-[#1976D2] text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Duyệt Chương
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('stories')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'stories' ? 'bg-[#1976D2] text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Duyệt Truyện
              </button>
            </div>
          )}
        </div>
      </div>

      {reviewMethod === 'ai' ? (
        <div className="bg-white rounded-2xl border border-violet-200 p-10 text-center shadow-xs space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-violet-50 text-[#7C4DFF] flex items-center justify-center text-2xl mx-auto">
            ⚡
          </div>
          <div className="space-y-1.5 max-w-lg mx-auto">
            <h2 className="text-lg font-bold text-slate-900">
              Kiểm duyệt tự động bằng Sentinel-AI (Đang phát triển)
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              Tính năng tự động quét nội dung vi phạm, phát hiện đạo văn và chấm điểm tin cậy AI sẽ được tích hợp ở giai đoạn tiếp theo. Hiện tại vui lòng sử dụng chế độ <strong>Duyệt thủ công</strong>.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setReviewMethod('manual')}
            className="px-5 py-2.5 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Quay lại Duyệt thủ công
          </button>
        </div>
      ) : (
        <>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { value: '1', label: 'Chờ duyệt' },
            { value: '', label: 'Tất cả' },
            { value: '2', label: 'Đã duyệt' },
            { value: '3', label: 'Từ chối' },
            { value: '4', label: 'Đã khóa/ẩn' },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === tab.value
                  ? 'bg-[#7C4DFF] text-white'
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
          placeholder={activeTab === 'stories' ? 'Tìm tên truyện...' : 'Tìm tên chương...'}
          className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 w-full sm:w-64 focus:bg-white focus:outline-none focus:border-[#1976D2]"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">Đang tải dữ liệu kiểm duyệt...</div>
        ) : error ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-rose-600">{error}</p>
            <button
              type="button"
              onClick={fetchData}
              className="px-4 py-2 rounded-xl bg-[#1976D2] text-white text-xs font-semibold cursor-pointer"
            >
              Thử lại
            </button>
          </div>
        ) : activeTab === 'stories' ? (
          stories.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-400">Không có truyện nào ở trạng thái này.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 px-4">Truyện</th>
                    <th className="py-3.5 px-3">Tác giả</th>
                    <th className="py-3.5 px-3">Số chương</th>
                    <th className="py-3.5 px-3">Trạng thái</th>
                    <th className="py-3.5 px-4 text-right">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {stories.map((story) => {
                    const st = STATUS_MAP[story.status] || STATUS_MAP[0]
                    const isBusy = busyId === story._id
                    return (
                      <tr key={story._id} className="hover:bg-slate-50/60">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900">{story.title}</div>
                          <div className="text-[11px] text-slate-400 line-clamp-1 max-w-md">{story.description}</div>
                        </td>
                        <td className="py-3.5 px-3 text-slate-700 whitespace-nowrap">
                          {story.writer?.penName || '—'}
                        </td>
                        <td className="py-3.5 px-3 font-medium text-slate-600 whitespace-nowrap">
                          {story.chapterCount || 0} chương
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${st.style}`}>
                            {st.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {story.status === 1 && (
                              <>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleReviewStory(story._id, 'approve')}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#2E7D32] font-semibold cursor-pointer"
                                >
                                  Duyệt
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleReviewStory(story._id, 'reject')}
                                  className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold cursor-pointer"
                                >
                                  Từ chối
                                </button>
                              </>
                            )}
                            {story.status === 2 && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleLockStory(story._id, true)}
                                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                              >
                                Khóa
                              </button>
                            )}
                            {story.status === 4 && story.isLocked && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleLockStory(story._id, false)}
                                className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#1976D2] font-semibold cursor-pointer"
                              >
                                Mở khóa
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : chapters.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">Không có chương nào ở trạng thái này.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 px-4">Chương &amp; Bộ truyện</th>
                  <th className="py-3.5 px-3">Tác giả</th>
                  <th className="py-3.5 px-3">Số từ</th>
                  <th className="py-3.5 px-3">Trạng thái</th>
                  <th className="py-3.5 px-4 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {chapters.map((chapter) => {
                  const st = STATUS_MAP[chapter.status] || STATUS_MAP[0]
                  const storyId = chapter.storyId
                  const isBusy = busyId === chapter._id
                  return (
                    <tr key={chapter._id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">
                          Chương {chapter.chapterNumber}: {chapter.title}
                        </div>
                        <div className="text-[11px] text-[#1976D2] font-medium">
                          {chapter.story?.title || 'Truyện'}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-slate-700 whitespace-nowrap">
                        {chapter.story?.writer || '—'}
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                        {Number(chapter.wordCount || 0).toLocaleString('vi-VN')} từ
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${st.style}`}>
                          {st.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openChapterPreview(storyId, chapter._id)}
                            className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#1976D2] font-semibold cursor-pointer"
                          >
                            Đọc nội dung
                          </button>

                          {chapter.status === 1 && (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleReviewChapter(storyId, chapter._id, 'approve')}
                                className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#2E7D32] font-semibold cursor-pointer"
                              >
                                Duyệt
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleReviewChapter(storyId, chapter._id, 'reject')}
                                className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold cursor-pointer"
                              >
                                Từ chối
                              </button>
                            </>
                          )}
                          {chapter.status === 2 && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleLockChapter(storyId, chapter._id, true)}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                            >
                              Khóa
                            </button>
                          )}
                          {chapter.status === 4 && chapter.isLocked && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleLockChapter(storyId, chapter._id, false)}
                              className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#1976D2] font-semibold cursor-pointer"
                            >
                              Mở khóa
                            </button>
                          )}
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

      {/* Preview Chapter Modal */}
      {(previewLoading || previewChapter) && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-3xl w-full max-h-[85vh] flex flex-col shadow-xl">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-[#1976D2]">
                  {previewChapter?.story?.title}
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  {previewLoading
                    ? 'Đang tải nội dung...'
                    : `Chương ${previewChapter?.chapterNumber}: ${previewChapter?.title}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewChapter(null)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto text-sm text-slate-700 leading-relaxed whitespace-pre-line flex-1">
              {previewLoading ? 'Vui lòng chờ...' : previewChapter?.content}
            </div>

            {previewChapter?.status === 1 && (
              <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    handleReviewChapter(previewChapter.storyId, previewChapter._id, 'reject')
                  }
                  className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold cursor-pointer"
                >
                  Từ chối
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleReviewChapter(previewChapter.storyId, previewChapter._id, 'approve')
                  }
                  className="px-5 py-2 rounded-xl bg-[#2E7D32] hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                >
                  Phê duyệt chương
                </button>
              </div>
            )}
          </div>
        </div>
      )}
        </>
      )}
    </div>
  )
}

export default ContentModeration
