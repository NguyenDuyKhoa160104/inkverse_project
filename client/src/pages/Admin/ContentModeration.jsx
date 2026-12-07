import { useCallback, useEffect, useState } from 'react'
import {
  getAdminStoryDetail,
  getAdminChapterDetail,
  getAdminChapters,
  getAllStoriesAdmin,
  lockAdminChapter,
  lockAdminStory,
  reviewAdminChapter,
  reviewAdminStory,
} from '../../services/admin.service'

const AiWarningBadge = ({ aiModeration }) => {
  const state = aiModeration?.status || 'not_scanned'
  const findingsCount = aiModeration?.findings?.length || 0
  const style = state === 'flagged'
    ? 'border-rose-200 bg-rose-50 text-rose-700'
    : state === 'safe'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
      : 'border-slate-200 bg-slate-50 text-slate-500'
  const label = state === 'flagged'
    ? `Nghi ngờ vi phạm · ${findingsCount}`
    : state === 'safe'
      ? 'An toàn'
      : state === 'not_scanned'
        ? 'Chưa quét'
        : 'Chưa quét được'

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${style}`}>
      <span aria-hidden="true">{state === 'flagged' ? '⚠' : state === 'safe' ? '✓' : '•'}</span>
      {label}
    </span>
  )
}

const HighlightText = ({ value = '', findings = [], field }) => {
  const ranges = findings
    .filter(item => item.field === field && Number.isInteger(item.start) && Number.isInteger(item.end))
    .sort((a, b) => a.start - b.start)
  if (!ranges.length) return value

  const parts = []
  let cursor = 0
  ranges.forEach((item, index) => {
    const start = Math.max(cursor, Math.min(value.length, item.start))
    const end = Math.max(start, Math.min(value.length, item.end))
    if (start > cursor) parts.push(value.slice(cursor, start))
    if (end > start) {
      parts.push(
        <mark
          key={`${field}-${index}-${start}`}
          title={`${item.category || 'Nghi vấn'}: ${item.reason || 'Cần xem xét'}`}
          className="rounded bg-rose-200 px-0.5 font-bold text-rose-900 decoration-rose-500 underline decoration-2 underline-offset-2"
        >
          {value.slice(start, end)}
        </mark>
      )
    }
    cursor = end
  })
  if (cursor < value.length) parts.push(value.slice(cursor))
  return parts
}

const AiReviewSummary = ({ aiModeration }) => (
  <div className={`rounded-xl border p-3 ${aiModeration?.status === 'flagged' ? 'border-rose-200 bg-rose-50/70' : aiModeration?.status === 'safe' ? 'border-emerald-200 bg-emerald-50/70' : 'border-slate-200 bg-slate-50'}`}>
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-bold text-slate-700">Cảnh báo AI</span>
      <AiWarningBadge aiModeration={aiModeration} />
      {aiModeration?.checkedAt && (
        <span className="text-[11px] text-slate-500">
          Rà soát lúc {new Date(aiModeration.checkedAt).toLocaleString('vi-VN')}
        </span>
      )}
    </div>
    <p className="mt-2 text-[11px] leading-relaxed text-slate-600">
      {aiModeration?.status === 'flagged'
        ? 'AI chỉ đưa ra cảnh báo tham khảo. Quản trị viên là người quyết định phê duyệt hoặc từ chối.'
        : aiModeration?.status === 'safe'
          ? 'AI chưa phát hiện từ ngữ đáng ngờ; quản trị viên vẫn cần tự xem xét nội dung.'
          : aiModeration?.status === 'not_scanned'
            ? 'Nội dung này chưa có kết quả AI; quản trị viên cần tự xem xét.'
            : 'AI chưa thể rà soát nội dung; quản trị viên cần tự xem xét.'}
    </p>
    {!!aiModeration?.findings?.length && (
      <ul className="mt-2 space-y-1">
        {aiModeration.findings.map((item, index) => (
          <li key={`${item.field}-${item.start}-${index}`} className="text-[11px] leading-relaxed text-rose-800">
            <strong>{item.category}: “{item.text}”</strong> — {item.reason}
          </li>
        ))}
      </ul>
    )}
  </div>
)

const STATUS_MAP = {
  0: { label: 'Bản nháp', style: 'bg-slate-100 text-slate-600 border-slate-200' },
  1: { label: 'Chờ duyệt', style: 'bg-amber-50 text-amber-700 border-amber-200' },
  2: { label: 'Đã xuất bản', style: 'bg-emerald-50 text-[#2E7D32] border-emerald-200' },
  3: { label: 'Từ chối', style: 'bg-rose-50 text-rose-600 border-rose-200' },
  4: { label: 'Đã khóa/ẩn', style: 'bg-slate-200 text-slate-700 border-slate-300' },
}

const ContentModeration = ({ defaultTab = 'chapters' }) => {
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
  const [previewStory, setPreviewStory] = useState(null)
  const [previewStoryLoading, setPreviewStoryLoading] = useState(false)
  const [rejectRequest, setRejectRequest] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [rejectError, setRejectError] = useState('')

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

  const handleReviewStory = async (storyId, decision, note = '') => {
    setBusyId(storyId)
    try {
      await reviewAdminStory(storyId, { decision, note })
      setPreviewStory(null)
      await fetchData()
      return true
    } catch (err) {
      alert(err.response?.data?.message || 'Thao tác duyệt truyện thất bại.')
      return false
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

  const handleReviewChapter = async (storyId, chapterId, decision, note = '') => {
    setBusyId(chapterId)
    try {
      await reviewAdminChapter(storyId, chapterId, { decision, note })
      setPreviewChapter(null)
      await fetchData()
      return true
    } catch (err) {
      alert(err.response?.data?.message || 'Thao tác duyệt chương thất bại.')
      return false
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
    setPreviewChapter(null)
    try {
      const res = await getAdminChapterDetail(storyId, chapterId)
      setPreviewChapter(res?.chapter || null)
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể tải nội dung chương.')
    } finally {
      setPreviewLoading(false)
    }
  }

  const openStoryPreview = async (storyId) => {
    setPreviewStoryLoading(true)
    setPreviewStory(null)
    try {
      const res = await getAdminStoryDetail(storyId)
      setPreviewStory(res?.story || null)
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể tải thông tin truyện.')
    } finally {
      setPreviewStoryLoading(false)
    }
  }

  const requestReject = (target) => {
    setRejectRequest(target)
    setRejectReason('')
    setRejectError('')
  }

  const confirmReject = async () => {
    if (!rejectReason.trim()) {
      setRejectError('Vui lòng nhập lý do từ chối trước khi xác nhận.')
      return
    }
    const target = rejectRequest
    if (!target) return
    setRejectError('')
    const succeeded = target.kind === 'story'
      ? await handleReviewStory(target.storyId, 'reject', rejectReason.trim())
      : await handleReviewChapter(target.storyId, target.chapterId, 'reject', rejectReason.trim())
    if (!succeeded) return
    setRejectRequest(null)
    setRejectReason('')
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

        {/* Queue controls */}
        <div className="flex flex-wrap items-center gap-2">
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
          <span className="rounded-xl border border-violet-200 bg-violet-50 px-3 py-2 text-[11px] font-semibold text-violet-800">
            Gemini chỉ gắn cờ · quyết định thuộc về quản trị viên
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { value: '1', label: 'Chờ duyệt' },
            { value: '', label: 'Tất cả' },
            { value: '2', label: 'Đã xuất bản' },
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
                    <th className="py-3.5 px-3">Cảnh báo AI</th>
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
                          <AiWarningBadge aiModeration={story.aiModeration} />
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
                              onClick={() => openStoryPreview(story._id)}
                              className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#1976D2] font-semibold cursor-pointer"
                            >
                              Xem chi tiết
                            </button>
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
                                  onClick={() => requestReject({ kind: 'story', storyId: story._id, title: story.title })}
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
                  <th className="py-3.5 px-3">Cảnh báo AI</th>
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
                        <AiWarningBadge aiModeration={chapter.aiModeration} />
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
                            Xem chi tiết
                          </button>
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
                    : <>Chương {previewChapter?.chapterNumber}: <HighlightText value={previewChapter?.title || ''} findings={previewChapter?.aiModeration?.findings || []} field="title" /></>}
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

            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {previewLoading ? (
                <div className="text-sm text-slate-500">Vui lòng chờ...</div>
              ) : (
                <>
                  <AiReviewSummary aiModeration={previewChapter?.aiModeration} />
                  <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    <HighlightText
                      value={previewChapter?.content || ''}
                      findings={previewChapter?.aiModeration?.findings || []}
                      field="content"
                    />
                  </div>
                </>
              )}
            </div>

            {previewChapter?.status === 1 && (
              <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={busyId === previewChapter._id}
                  onClick={() => requestReject({
                    kind: 'chapter',
                    storyId: previewChapter.storyId,
                    chapterId: previewChapter._id,
                    title: `Chương ${previewChapter.chapterNumber}: ${previewChapter.title}`
                  })}
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  Từ chối
                </button>
                <button
                  type="button"
                  disabled={busyId === previewChapter._id}
                  onClick={() =>
                    handleReviewChapter(previewChapter.storyId, previewChapter._id, 'approve')
                  }
                  className="px-5 py-2 rounded-xl bg-[#2E7D32] hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                >
                  Phê duyệt
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Preview Story Modal */}
      {(previewStoryLoading || previewStory) && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-3xl w-full max-h-[85vh] flex flex-col shadow-xl">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#1976D2]">Chi tiết truyện</p>
                <h3 className="text-lg font-bold text-slate-900">
                  {previewStoryLoading ? 'Đang tải thông tin...' : previewStory?.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewStory(null)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Đóng chi tiết truyện"
              >
                ✕
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {previewStoryLoading ? (
                <p className="text-sm text-slate-500">Vui lòng chờ...</p>
              ) : (
                <>
                  <AiReviewSummary aiModeration={previewStory?.aiModeration} />
                  <div>
                    <h4 className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-400">Tên truyện</h4>
                    <p className="text-sm font-semibold text-slate-800">
                      <HighlightText value={previewStory?.title || ''} findings={previewStory?.aiModeration?.findings || []} field="title" />
                    </p>
                  </div>
                  <div>
                    <h4 className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-400">Mô tả</h4>
                    <p className="text-sm leading-relaxed whitespace-pre-line text-slate-700">
                      <HighlightText value={previewStory?.description || ''} findings={previewStory?.aiModeration?.findings || []} field="description" />
                    </p>
                  </div>
                </>
              )}
            </div>
            {previewStory?.status === 1 && (
              <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={busyId === previewStory._id}
                  onClick={() => requestReject({ kind: 'story', storyId: previewStory._id, title: previewStory.title })}
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  Từ chối
                </button>
                <button
                  type="button"
                  disabled={busyId === previewStory._id}
                  onClick={() => handleReviewStory(previewStory._id, 'approve')}
                  className="px-5 py-2 rounded-xl bg-[#2E7D32] hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  Phê duyệt
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Rejection Reason Modal */}
      {rejectRequest && (
        <div className="fixed inset-0 z-[60] bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={(event) => { event.preventDefault(); confirmReject() }}
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl"
          >
            <div className="border-b border-slate-100 px-6 py-4">
              <h3 className="text-lg font-bold text-slate-900">Lý do từ chối</h3>
              <p className="mt-1 text-xs text-slate-500">{rejectRequest.title}</p>
            </div>
            <div className="space-y-2 p-6">
              <label htmlFor="moderation-rejection-reason" className="text-xs font-semibold text-slate-700">
                Nhập lý do để tác giả xem và cập nhật nội dung <span className="text-rose-600">*</span>
              </label>
              <textarea
                id="moderation-rejection-reason"
                autoFocus
                required
                minLength={1}
                rows={5}
                value={rejectReason}
                onChange={(event) => { setRejectReason(event.target.value); setRejectError('') }}
                placeholder="Nêu rõ nội dung cần chỉnh sửa..."
                className="w-full resize-y rounded-xl border border-slate-200 px-3.5 py-3 text-sm text-slate-800 outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
              />
              {rejectError && <p role="alert" className="text-xs font-medium text-rose-600">{rejectError}</p>}
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 px-6 py-4">
              <button
                type="button"
                onClick={() => setRejectRequest(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={Boolean(busyId)}
                className="rounded-xl bg-rose-600 px-5 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                Xác nhận từ chối
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default ContentModeration
