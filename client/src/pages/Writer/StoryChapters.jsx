import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  deleteWriterChapter,
  getWriterChapters,
  getWriterStoryById,
  updateWriterChapterStatus,
} from '../../services/writer.service'

const STATUS_MAP = {
  0: { label: 'Bản nháp', className: 'border-slate-200 bg-slate-100 text-slate-600' },
  1: { label: 'Chờ duyệt', className: 'border-amber-200 bg-amber-50 text-amber-700' },
  2: { label: 'Đã duyệt', className: 'border-emerald-200 bg-emerald-50 text-emerald-700' },
  3: { label: 'Từ chối', className: 'border-rose-200 bg-rose-50 text-rose-600' },
  4: { label: 'Đã ẩn', className: 'border-slate-300 bg-slate-200 text-slate-700' },
}

const StoryChapters = () => {
  const { storyId } = useParams()
  const [story, setStory] = useState(null)
  const [chapters, setChapters] = useState([])
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [storyData, chapterData] = await Promise.all([getWriterStoryById(storyId), getWriterChapters(storyId)])
      setStory(storyData?.story || null)
      setChapters(Array.isArray(chapterData?.chapters) ? chapterData.chapters : [])
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải chương truyện.')
    } finally {
      setLoading(false)
    }
  }, [storyId])

  useEffect(() => { fetchData() }, [fetchData])

  const filteredChapters = useMemo(
    () => chapters.filter((chapter) => statusFilter === '' || chapter.status === Number(statusFilter)),
    [chapters, statusFilter],
  )

  const handleStatusChange = async (chapter, status) => {
    setBusyId(chapter._id)
    try {
      await updateWriterChapterStatus(storyId, chapter._id, status)
      await fetchData()
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể cập nhật trạng thái chương.')
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (chapter) => {
    if (!window.confirm(`Xóa chương ${chapter.chapterNumber}: “${chapter.title}”?`)) return
    setBusyId(chapter._id)
    try {
      await deleteWriterChapter(storyId, chapter._id)
      setChapters((current) => current.filter((item) => item._id !== chapter._id))
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể xóa chương.')
    } finally {
      setBusyId(null)
    }
  }

  const totalWords = chapters.reduce((sum, chapter) => sum + (chapter.wordCount || 0), 0)

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link to="/writer/chapters" className="text-xs font-semibold text-[#1976D2] hover:underline">← Tất cả truyện</Link>
          <p className="mt-3 text-xs font-bold uppercase tracking-[0.18em] text-[#7C4DFF]">Quản lý nội dung</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{story?.title || 'Các chương truyện'}</h1>
          <p className="mt-1 text-sm text-slate-500">{chapters.length} chương · {totalWords.toLocaleString('vi-VN')} từ</p>
        </div>
        {!story?.isLocked && <Link to={`/writer/stories/${storyId}/chapters/new`} className="inline-flex items-center justify-center rounded-xl bg-[#1976D2] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">+ Viết chương mới</Link>}
      </header>

      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">{error}</div>}
      {story?.isLocked && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">Truyện đang bị Admin khóa. Bạn chưa thể chỉnh sửa hoặc đăng chương.</div>}

      <div className="flex flex-wrap gap-2">
        {[['', 'Tất cả'], ['0', 'Bản nháp'], ['1', 'Chờ duyệt'], ['2', 'Đã duyệt'], ['3', 'Từ chối'], ['4', 'Đã ẩn']].map(([value, label]) => (
          <button key={value} type="button" onClick={() => setStatusFilter(value)} className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${statusFilter === value ? 'bg-[#1976D2] text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>
            {label}{value === '' ? ` (${chapters.length})` : ''}
          </button>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-400">Đang tải chương...</div>
        ) : filteredChapters.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-semibold text-slate-800">{chapters.length ? 'Không có chương ở trạng thái này' : 'Truyện chưa có chương nào'}</p>
            <p className="mt-1 text-sm text-slate-500">Bắt đầu bằng cách viết chương đầu tiên của truyện.</p>
            {!chapters.length && <Link to={`/writer/stories/${storyId}/chapters/new`} className="mt-4 inline-flex rounded-xl bg-[#1976D2] px-4 py-2.5 text-sm font-semibold text-white">Viết chương đầu tiên</Link>}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredChapters.map((chapter) => {
              const status = STATUS_MAP[chapter.status] || STATUS_MAP[0]
              const busy = busyId === chapter._id
              return (
                <article key={chapter._id} className="flex flex-col gap-4 px-5 py-4 transition hover:bg-slate-50/70 lg:flex-row lg:items-center">
                  <div className="flex min-w-0 flex-1 items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-[#1976D2]">{String(chapter.chapterNumber).padStart(2, '0')}</div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate font-semibold text-slate-900">{chapter.title}</h2>
                        <span className={`rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${status.className}`}>{status.label}</span>
                        {chapter.reviewNote && <span className="text-xs text-rose-600">Ghi chú: {chapter.reviewNote}</span>}
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-400">
                        <span>{(chapter.wordCount || 0).toLocaleString('vi-VN')} từ</span>
                        <span>{chapter.isFree ? 'Miễn phí' : `${(chapter.price || 0).toLocaleString('vi-VN')} Xu`}</span>
                        <span>Cập nhật {chapter.updatedAt ? new Date(chapter.updatedAt).toLocaleDateString('vi-VN') : '—'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                    {!story?.isLocked && !chapter.isLocked && (chapter.status === 0 || chapter.status === 3) && <button type="button" disabled={busy} onClick={() => handleStatusChange(chapter, 1)} className="rounded-lg bg-violet-50 px-3 py-2 text-xs font-semibold text-[#7C4DFF] hover:bg-violet-100 disabled:opacity-50">Gửi duyệt</button>}
                    {!story?.isLocked && !chapter.isLocked && chapter.status === 1 && <button type="button" disabled={busy} onClick={() => handleStatusChange(chapter, 0)} className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-50">Rút về nháp</button>}
                    {!story?.isLocked && !chapter.isLocked && chapter.status === 2 && <button type="button" disabled={busy} onClick={() => handleStatusChange(chapter, 4)} className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-50">Ẩn chương</button>}
                    {chapter.status === 4 && !chapter.isLocked && !story?.isLocked && <button type="button" disabled={busy} onClick={() => handleStatusChange(chapter, 2)} className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50">Hiện lại</button>}
                    {!chapter.isLocked && !story?.isLocked ? <><Link to={`/writer/stories/${storyId}/chapters/${chapter._id}/edit`} className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-[#1976D2] hover:bg-blue-100">Sửa</Link><button type="button" disabled={busy} onClick={() => handleDelete(chapter)} className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 disabled:opacity-50">Xóa</button></> : <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-400">Admin khóa</span>}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

export default StoryChapters
