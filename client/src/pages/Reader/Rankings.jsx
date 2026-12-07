import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiAward, FiBookOpen, FiEye } from 'react-icons/fi'
import { getAllApprovedStories } from '../../services/reader.service'

const Rankings = () => {
  const [stories, setStories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAllApprovedStories()
      .then((res) => setStories(Array.isArray(res?.stories) ? res.stories : []))
      .catch(() => setStories([]))
      .finally(() => setLoading(false))
  }, [])

  const ranked = useMemo(() => {
    return [...stories].sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0))
  }, [stories])

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[#7C4DFF] mb-1">
          <FiAward className="w-3.5 h-3.5" />
          <span>Bảng xếp hạng thịnh hành</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Top Tác Phẩm Được Đọc Nhiều Nhất</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Xếp hạng tự động theo tổng lượt đọc thực tế trên nền tảng InkVerse
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">Đang tổng hợp bảng xếp hạng...</div>
        ) : ranked.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">Chưa có dữ liệu xếp hạng.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {ranked.map((story, idx) => (
              <Link
                key={story._id}
                to={`/stories/${story._id}`}
                className="flex items-center justify-between gap-4 p-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                      idx === 0
                        ? 'bg-amber-100 text-amber-700'
                        : idx === 1
                          ? 'bg-slate-200 text-slate-700'
                          : idx === 2
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-blue-50 text-[#1976D2]'
                    }`}
                  >
                    #{idx + 1}
                  </span>

                  {story.coverImage ? (
                    <img
                      src={story.coverImage}
                      alt={story.title}
                      className="w-12 h-16 object-cover rounded-xl border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-16 rounded-xl bg-gradient-to-br from-[#1976D2] to-[#7C4DFF] shrink-0" />
                  )}

                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 text-sm truncate">{story.title}</h3>
                    <p className="text-xs text-slate-500 truncate">
                      Tác giả: {story.writer?.penName || 'Ẩn danh'}
                    </p>
                    <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <FiBookOpen className="w-3 h-3" /> {story.chapterCount || 0} chương
                      </span>
                      {story.categories?.[0]?.name && (
                        <span className="text-[#1976D2] font-semibold">{story.categories[0].name}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="inline-flex items-center gap-1 text-sm font-bold text-[#1976D2]">
                    <FiEye className="w-4 h-4" />
                    <span>{Number(story.viewCount || 0).toLocaleString('vi-VN')}</span>
                  </div>
                  <div className="text-[11px] text-slate-400">lượt đọc</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Rankings
