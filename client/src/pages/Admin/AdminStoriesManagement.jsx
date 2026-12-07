import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAdminStories, reviewAdminStory, setAdminStoryLock } from '../../services/admin.service'

const STATUS = {
  0: ['Bản nháp', 'border-slate-200 bg-slate-100 text-slate-600'],
  1: ['Chờ duyệt', 'border-amber-200 bg-amber-50 text-amber-700'],
  2: ['Đã duyệt', 'border-emerald-200 bg-emerald-50 text-emerald-700'],
  3: ['Từ chối', 'border-rose-200 bg-rose-50 text-rose-700'],
  4: ['Ẩn / khóa', 'border-slate-300 bg-slate-200 text-slate-700'],
}

const storyPath = (id) => '/admin/stories/' + id

const AdminStoriesManagement = () => {
  const [stories, setStories] = useState([])
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await getAdminStories({ status, search })
      setStories(Array.isArray(result?.stories) ? result.stories : [])
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải danh sách truyện.')
    } finally {
      setLoading(false)
    }
  }, [status, search])

  useEffect(() => { load() }, [load])

  const handleReview = async (story, decision) => {
    let note = ''
    if (decision === 'reject') {
      note = window.prompt('Lý do từ chối truyện "' + story.title + '":')?.trim() || ''
      if (!note) return
    }
    setBusyId(story._id)
    setError('')
    try {
      await reviewAdminStory(story._id, decision, note)
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể lưu quyết định duyệt.')
    } finally {
      setBusyId(null)
    }
  }

  const toggleLock = async (story) => {
    const locked = story.isLocked !== true
    if (locked && !window.confirm('Khóa truyện "' + story.title + '"? Độc giả sẽ không truy cập được truyện.')) return
    setBusyId(story._id)
    setError('')
    try {
      await setAdminStoryLock(story._id, locked)
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể cập nhật trạng thái khóa truyện.')
    } finally {
      setBusyId(null)
    }
  }

  return <div className="space-y-6">
    <header>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7C4DFF]">Kiểm duyệt & nội dung</p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Truyện</h1>
      <p className="mt-1 text-sm text-slate-500">Xem nội dung toàn hệ thống, duyệt truyện chờ và khóa truyện đã duyệt khi cần.</p>
    </header>
    {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">{error}</div>}

    <section className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap gap-2">{[['', 'Tất cả'], ['1', 'Chờ duyệt'], ['0', 'Bản nháp'], ['2', 'Đã duyệt'], ['3', 'Từ chối'], ['4', 'Ẩn / khóa']].map(([value, label]) => <button key={value} type="button" onClick={() => setStatus(value)} className={status === value ? 'rounded-xl bg-[#1976D2] px-3 py-2 text-xs font-semibold text-white' : 'rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100'}>{label}</button>)}</div>
      <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm tên truyện..." className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#1976D2] focus:bg-white lg:w-72" />
    </section>

    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      {loading ? <div className="p-10 text-center text-sm text-slate-400">Đang tải truyện...</div> : stories.length === 0 ? (
        <div className="p-12 text-center"><p className="font-semibold text-slate-800">Không có truyện phù hợp</p><p className="mt-1 text-sm text-slate-500">Thử đổi bộ lọc hoặc từ khóa.</p></div>
      ) : <div className="overflow-x-auto"><table className="w-full min-w-[920px] border-collapse text-left">
        <thead><tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-400"><th className="px-4 py-3.5">Truyện / Tác giả</th><th className="px-3 py-3.5">Chương</th><th className="px-3 py-3.5">Trạng thái</th><th className="px-3 py-3.5">Duyệt bởi</th><th className="px-4 py-3.5 text-right">Thao tác</th></tr></thead>
        <tbody className="divide-y divide-slate-100 text-xs">{stories.map((story) => {
          const [baseLabel, style] = STATUS[story.status] || STATUS[0]
          const label = story.status === 4 && !story.isLocked ? 'Đang ẩn' : baseLabel
          const busy = busyId === story._id
          return <tr key={story._id} className="hover:bg-slate-50/60">
            <td className="px-4 py-4"><div className="flex items-center gap-3">{story.coverImage ? <img src={story.coverImage} alt="" className="h-14 w-10 rounded-lg border border-slate-100 object-cover" /> : <div className="h-14 w-10 rounded-lg bg-gradient-to-br from-blue-500 to-violet-500" />}<div className="min-w-0"><Link to={storyPath(story._id)} className="max-w-sm truncate font-bold text-slate-900 hover:text-[#1976D2]">{story.title}</Link><p className="mt-1 text-slate-500">{story.writer?.penName || 'Chưa có tác giả'} · /{story.slug}</p>{story.reviewNote && <p className="mt-1 max-w-sm truncate text-rose-600">Lý do: {story.reviewNote}</p>}</div></div></td>
            <td className="px-3 py-4 font-semibold"><Link to={storyPath(story._id) + '/chapters'} className="text-[#1976D2] hover:underline">{story.chapterCount || 0} chương</Link></td>
            <td className="px-3 py-4"><span className={'inline-block rounded-lg border px-2.5 py-1 text-[11px] font-semibold ' + style}>{label}</span></td>
            <td className="px-3 py-4 text-slate-500">{story.reviewedByName || '—'}{story.reviewedAt && <span className="block text-[11px] text-slate-400">{new Date(story.reviewedAt).toLocaleDateString('vi-VN')}</span>}</td>
            <td className="px-4 py-4"><div className="flex justify-end gap-1.5">
              {story.status === 1 && <><button disabled={busy} onClick={() => handleReview(story, 'approve')} className="rounded-lg bg-emerald-50 px-2.5 py-1.5 font-semibold text-emerald-700 disabled:opacity-50">Duyệt</button><button disabled={busy} onClick={() => handleReview(story, 'reject')} className="rounded-lg bg-rose-50 px-2.5 py-1.5 font-semibold text-rose-700 disabled:opacity-50">Từ chối</button></>}
              {(story.status === 2 || story.status === 4) && <button disabled={busy} onClick={() => toggleLock(story)} className={story.isLocked ? 'rounded-lg bg-emerald-50 px-2.5 py-1.5 font-semibold text-emerald-700 disabled:opacity-50' : 'rounded-lg bg-rose-50 px-2.5 py-1.5 font-semibold text-rose-700 disabled:opacity-50'}>{story.isLocked ? 'Mở khóa' : 'Khóa'}</button>}
              <Link to={storyPath(story._id)} className="rounded-lg bg-blue-50 px-2.5 py-1.5 font-semibold text-[#1976D2]">Xem</Link>
            </div></td>
          </tr>
        })}</tbody>
      </table></div>}
    </section>
  </div>
}

export default AdminStoriesManagement
