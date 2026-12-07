import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getAdminChapters, getAdminStory, reviewAdminStory, setAdminStoryLock } from '../../services/admin.service'

const STATUS = {
  0: ['Bản nháp', 'bg-slate-100 text-slate-600'],
  1: ['Chờ duyệt', 'bg-amber-50 text-amber-700'],
  2: ['Đã duyệt', 'bg-emerald-50 text-emerald-700'],
  3: ['Từ chối', 'bg-rose-50 text-rose-700'],
  4: ['Ẩn / khóa', 'bg-slate-200 text-slate-700'],
}

const AdminStoryDetails = () => {
  const { storyId } = useParams()
  const [story, setStory] = useState(null)
  const [chapters, setChapters] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [storyData, chaptersData] = await Promise.all([getAdminStory(storyId), getAdminChapters(storyId)])
      setStory(storyData?.story || null)
      setChapters(chaptersData?.chapters || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải nội dung truyện.')
    } finally {
      setLoading(false)
    }
  }, [storyId])

  useEffect(() => { load() }, [load])

  const review = async (decision) => {
    let note = ''
    if (decision === 'reject') {
      note = window.prompt('Lý do từ chối truyện "' + (story?.title || '') + '":')?.trim() || ''
      if (!note) return
    }
    setBusy(true)
    setError('')
    try {
      await reviewAdminStory(storyId, decision, note)
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể lưu quyết định duyệt.')
    } finally {
      setBusy(false)
    }
  }

  const toggleLock = async () => {
    const locked = story?.isLocked !== true
    if (locked && !window.confirm('Khóa truyện này? Độc giả sẽ không truy cập được truyện.')) return
    setBusy(true)
    setError('')
    try {
      await setAdminStoryLock(storyId, locked)
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể cập nhật trạng thái khóa.')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-400">Đang tải truyện...</div>
  if (!story) return <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-8 text-center"><p className="font-semibold text-slate-800">{error || 'Không tìm thấy truyện.'}</p><Link to="/admin/stories" className="text-sm font-semibold text-[#1976D2]">Quay lại danh sách</Link></div>

  const [baseStatusLabel, statusStyle] = STATUS[story.status] || STATUS[0]
  const statusLabel = story.status === 4 && !story.isLocked ? 'Đang ẩn' : baseStatusLabel
  const chaptersPath = '/admin/stories/' + storyId + '/chapters'

  return <div className="space-y-6">
    <header><Link to="/admin/stories" className="text-xs font-semibold text-[#1976D2] hover:underline">← Danh sách truyện</Link><div className="mt-3 flex flex-wrap items-center gap-3"><h1 className="text-2xl font-bold text-slate-900">{story.title}</h1><span className={'rounded-lg px-2.5 py-1 text-xs font-semibold ' + statusStyle}>{statusLabel}</span></div><p className="mt-1 text-sm text-slate-500">/{story.slug} · Tác giả: {story.writer?.penName || 'Chưa có tác giả'}</p></header>
    {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">{error}</div>}
    <section className="grid gap-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm md:grid-cols-[160px_1fr]">
      {story.coverImage ? <img src={story.coverImage} alt="" className="h-56 w-40 rounded-xl border border-slate-100 object-cover" /> : <div className="h-56 w-40 rounded-xl bg-gradient-to-br from-blue-500 to-violet-500" />}
      <div className="min-w-0"><div className="flex flex-wrap gap-2">{story.categories?.map((category) => <span key={category._id} className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#1976D2]">{category.name}</span>)}</div><h2 className="mt-4 text-sm font-bold text-slate-800">Giới thiệu</h2><p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">{story.description}</p><div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500"><span>{story.chapterCount} chương</span><span>{story.isCompleted ? 'Đã hoàn thành' : 'Đang tiếp tục'}</span><span>{story.accessType === 'PAID' ? 'Trả phí · ' + story.price + ' Xu' : 'Miễn phí'}</span><span>{(story.viewCount || 0).toLocaleString('vi-VN')} lượt xem</span></div>
        {story.reviewNote && <p className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">Lý do từ chối: {story.reviewNote}</p>}
        {story.reviewedByName && <p className="mt-2 text-xs text-slate-400">Duyệt bởi {story.reviewedByName}{story.reviewedAt ? ' · ' + new Date(story.reviewedAt).toLocaleString('vi-VN') : ''}</p>}
        <div className="mt-5 flex flex-wrap gap-2">{story.status === 1 && <><button disabled={busy} onClick={() => review('approve')} className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">Duyệt truyện</button><button disabled={busy} onClick={() => review('reject')} className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">Từ chối</button></>}{(story.status === 2 || story.status === 4) && <button disabled={busy} onClick={toggleLock} className={story.isLocked ? 'rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50' : 'rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50'}>{story.isLocked ? 'Mở khóa truyện' : 'Khóa truyện'}</button>}</div>
      </div>
    </section>
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><h2 className="font-bold text-slate-900">Danh sách chương</h2><p className="mt-1 text-xs text-slate-500">Mở chương để đọc toàn văn và kiểm duyệt.</p></div><Link to={chaptersPath} className="text-xs font-semibold text-[#1976D2] hover:underline">Quản lý danh sách →</Link></div>
      {chapters.length ? <div className="divide-y divide-slate-100">{chapters.map((chapter) => <Link key={chapter._id} to={chaptersPath + '/' + chapter._id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-[#1976D2]">{String(chapter.chapterNumber).padStart(2, '0')}</span><span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800">{chapter.title}</span><span className="text-xs text-slate-400">{chapter.wordCount || 0} từ</span><span className={'rounded-lg px-2 py-1 text-[11px] font-semibold ' + (STATUS[chapter.status]?.[1] || STATUS[0][1])}>{STATUS[chapter.status]?.[0] || STATUS[0][0]}</span><span className="text-xs font-semibold text-[#1976D2]">Đọc</span></Link>)}</div> : <p className="p-8 text-center text-sm text-slate-400">Truyện chưa có chương.</p>}
    </section>
  </div>
}

export default AdminStoryDetails
