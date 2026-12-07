import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getAdminChapter, reviewAdminChapter, setAdminChapterLock } from '../../services/admin.service'

const STATUS = {
  0: ['Bản nháp', 'bg-slate-100 text-slate-600'],
  1: ['Chờ duyệt', 'bg-amber-50 text-amber-700'],
  2: ['Đã duyệt', 'bg-emerald-50 text-emerald-700'],
  3: ['Từ chối', 'bg-rose-50 text-rose-700'],
  4: ['Ẩn / khóa', 'bg-slate-200 text-slate-700'],
}

const AdminChapterReader = () => {
  const { storyId, chapterId } = useParams()
  const [chapter, setChapter] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await getAdminChapter(storyId, chapterId)
      setChapter(result?.chapter || null)
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải nội dung chương.')
    } finally {
      setLoading(false)
    }
  }, [storyId, chapterId])

  useEffect(() => { load() }, [load])

  const review = async (decision) => {
    let note = ''
    if (decision === 'reject') {
      note = window.prompt('Lý do từ chối chương này:')?.trim() || ''
      if (!note) return
    }
    setBusy(true)
    setError('')
    try {
      await reviewAdminChapter(storyId, chapterId, decision, note)
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể lưu quyết định duyệt.')
    } finally {
      setBusy(false)
    }
  }

  const toggleLock = async () => {
    const locked = chapter?.isLocked !== true
    if (locked && !window.confirm('Khóa chương này? Độc giả sẽ không đọc được chương.')) return
    setBusy(true)
    setError('')
    try {
      await setAdminChapterLock(storyId, chapterId, locked)
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể cập nhật trạng thái khóa.')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-400">Đang tải chương...</div>
  if (!chapter) return <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-8 text-center"><p className="font-semibold text-slate-800">{error || 'Không tìm thấy chương.'}</p><Link to="/admin/stories" className="text-sm font-semibold text-[#1976D2]">Quay lại danh sách truyện</Link></div>

  const [baseStatusLabel, statusStyle] = STATUS[chapter.status] || STATUS[0]
  const statusLabel = chapter.status === 4 && !chapter.isLocked ? 'Đang ẩn' : baseStatusLabel
  const chapterListPath = '/admin/stories/' + storyId + '/chapters'

  return <div className="mx-auto max-w-4xl space-y-5">
    <header><Link to={chapterListPath} className="text-xs font-semibold text-[#1976D2] hover:underline">← Danh sách chương</Link><p className="mt-3 text-xs font-bold uppercase tracking-[0.18em] text-[#7C4DFF]"><Link to={'/admin/stories/' + storyId} className="hover:underline">{chapter.story?.title || 'Truyện'}</Link></p><div className="mt-1 flex flex-wrap items-center gap-3"><h1 className="text-2xl font-bold text-slate-900">Chương {chapter.chapterNumber}: {chapter.title}</h1><span className={'rounded-lg px-2.5 py-1 text-xs font-semibold ' + statusStyle}>{statusLabel}</span></div><p className="mt-1 text-sm text-slate-500">{chapter.story?.writer ? 'Tác giả: ' + chapter.story.writer + ' · ' : ''}{chapter.wordCount || 0} từ · {chapter.isFree ? 'Miễn phí' : (chapter.price || 0) + ' Xu'}</p></header>
    {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">{error}</div>}
    {chapter.reviewNote && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">Lý do từ chối: {chapter.reviewNote}</div>}
    {chapter.reviewedByName && <p className="text-xs text-slate-400">Duyệt bởi {chapter.reviewedByName}{chapter.reviewedAt ? ' · ' + new Date(chapter.reviewedAt).toLocaleString('vi-VN') : ''}</p>}
    <article className="rounded-2xl border border-slate-200/80 bg-white px-6 py-8 shadow-sm sm:px-10 sm:py-12"><div className="whitespace-pre-wrap text-[16px] leading-8 text-slate-800">{chapter.content}</div></article>
    <footer className="flex flex-wrap justify-end gap-2">{chapter.status === 1 && <><button disabled={busy} onClick={() => review('approve')} className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">Duyệt chương</button><button disabled={busy} onClick={() => review('reject')} className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">Từ chối</button></>}{(chapter.status === 2 || chapter.status === 4) && <button disabled={busy} onClick={toggleLock} className={chapter.isLocked ? 'rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50' : 'rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50'}>{chapter.isLocked ? 'Mở khóa chương' : 'Khóa chương'}</button>}</footer>
  </div>
}

export default AdminChapterReader
