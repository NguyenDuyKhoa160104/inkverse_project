import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getAdminChapters, reviewAdminChapter, setAdminChapterLock } from '../../services/admin.service'

const STATUS = {
  0: ['Bản nháp', 'border-slate-200 bg-slate-100 text-slate-600'],
  1: ['Chờ duyệt', 'border-amber-200 bg-amber-50 text-amber-700'],
  2: ['Đã duyệt', 'border-emerald-200 bg-emerald-50 text-emerald-700'],
  3: ['Từ chối', 'border-rose-200 bg-rose-50 text-rose-700'],
  4: ['Ẩn / khóa', 'border-slate-300 bg-slate-200 text-slate-700'],
}

const chaptersPath = (storyId) => '/admin/stories/' + storyId + '/chapters'

const AdminChaptersManagement = () => {
  const { storyId } = useParams()
  const [story, setStory] = useState(null)
  const [chapters, setChapters] = useState([])
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await getAdminChapters(storyId, { status, search })
      setStory(result?.story || null)
      setChapters(Array.isArray(result?.chapters) ? result.chapters : [])
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải chương truyện.')
    } finally {
      setLoading(false)
    }
  }, [storyId, status, search])

  useEffect(() => { load() }, [load])

  const review = async (chapter, decision) => {
    let note = ''
    if (decision === 'reject') {
      note = window.prompt('Lý do từ chối chương ' + chapter.chapterNumber + ':')?.trim() || ''
      if (!note) return
    }
    setBusyId(chapter._id)
    setError('')
    try {
      await reviewAdminChapter(storyId, chapter._id, decision, note)
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể lưu quyết định duyệt.')
    } finally {
      setBusyId(null)
    }
  }

  const toggleLock = async (chapter) => {
    const locked = chapter.isLocked !== true
    if (locked && !window.confirm('Khóa chương ' + chapter.chapterNumber + ': "' + chapter.title + '"?')) return
    setBusyId(chapter._id)
    setError('')
    try {
      await setAdminChapterLock(storyId, chapter._id, locked)
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể cập nhật trạng thái khóa chương.')
    } finally {
      setBusyId(null)
    }
  }

  return <div className="space-y-6">
    <header>
      <Link to="/admin/stories" className="text-xs font-semibold text-[#1976D2] hover:underline">← Quản lý truyện</Link>
      <p className="mt-3 text-xs font-bold uppercase tracking-[0.18em] text-[#7C4DFF]">Kiểm duyệt & nội dung</p>
      <h1 className="mt-1 text-2xl font-bold text-slate-900">{story?.title || 'Chương truyện'}</h1>
      <p className="mt-1 text-sm text-slate-500">Xem và đọc chương; duyệt chương chờ hoặc khóa chương đã duyệt.</p>
    </header>
    {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">{error}</div>}

    <section className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap gap-2">{[['', 'Tất cả'], ['1', 'Chờ duyệt'], ['0', 'Bản nháp'], ['2', 'Đã duyệt'], ['3', 'Từ chối'], ['4', 'Ẩn / khóa']].map(([value, label]) => <button key={value} type="button" onClick={() => setStatus(value)} className={status === value ? 'rounded-xl bg-[#1976D2] px-3 py-2 text-xs font-semibold text-white' : 'rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100'}>{label}</button>)}</div>
      <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm tên chương..." className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#1976D2] focus:bg-white lg:w-72" />
    </section>

    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      {loading ? <div className="p-10 text-center text-sm text-slate-400">Đang tải chương...</div> : chapters.length === 0 ? <div className="p-12 text-center"><p className="font-semibold text-slate-800">Không có chương phù hợp</p><p className="mt-1 text-sm text-slate-500">Thử đổi trạng thái hoặc từ khóa.</p></div> : (
        <div className="divide-y divide-slate-100">{chapters.map((chapter) => {
          const [baseLabel, style] = STATUS[chapter.status] || STATUS[0]
          const label = chapter.status === 4 && !chapter.isLocked ? 'Đang ẩn' : baseLabel
          const busy = busyId === chapter._id
          const readerPath = chaptersPath(storyId) + '/' + chapter._id
          return <article key={chapter._id} className="flex flex-col gap-4 px-5 py-4 lg:flex-row lg:items-center">
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 font-bold text-[#1976D2]">{String(chapter.chapterNumber).padStart(2, '0')}</div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold text-slate-900">{chapter.title}</h2><span className={'rounded-lg border px-2 py-0.5 text-[11px] font-semibold ' + style}>{label}</span></div>
                <p className="mt-1 text-xs text-slate-500">{chapter.wordCount || 0} từ · {chapter.isFree ? 'Miễn phí' : (chapter.price || 0) + ' Xu'}{chapter.reviewNote ? ' · Lý do: ' + chapter.reviewNote : ''}</p>
                {chapter.reviewedByName && <p className="mt-1 text-[11px] text-slate-400">Duyệt bởi {chapter.reviewedByName}{chapter.reviewedAt ? ' · ' + new Date(chapter.reviewedAt).toLocaleDateString('vi-VN') : ''}</p>}
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 lg:justify-end">
              {chapter.status === 1 && <><button disabled={busy} onClick={() => review(chapter, 'approve')} className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 disabled:opacity-50">Duyệt</button><button disabled={busy} onClick={() => review(chapter, 'reject')} className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 disabled:opacity-50">Từ chối</button></>}
              {(chapter.status === 2 || chapter.status === 4) && <button disabled={busy} onClick={() => toggleLock(chapter)} className={chapter.isLocked ? 'rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 disabled:opacity-50' : 'rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 disabled:opacity-50'}>{chapter.isLocked ? 'Mở khóa' : 'Khóa'}</button>}
              <Link to={readerPath} className="rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-[#1976D2]">Đọc chương</Link>
            </div>
          </article>
        })}</div>
      )}
    </section>
  </div>
}

export default AdminChaptersManagement
