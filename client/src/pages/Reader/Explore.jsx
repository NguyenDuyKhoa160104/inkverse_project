import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiBookOpen, FiEye, FiGrid, FiTag } from 'react-icons/fi'
import { getAllApprovedStories, getReaderCategories } from '../../services/reader.service'

const Explore = () => {
  const [categories, setCategories] = useState([])
  const [stories, setStories] = useState([])
  const [selectedCat, setSelectedCat] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [catRes, storyRes] = await Promise.all([
          getReaderCategories().catch(() => ({ categories: [] })),
          getAllApprovedStories().catch(() => ({ stories: [] })),
        ])
        setCategories(Array.isArray(catRes?.categories) ? catRes.categories : [])
        setStories(Array.isArray(storyRes?.stories) ? storyRes.stories : [])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filtered = useMemo(() => {
    if (selectedCat === 'all') return stories
    return stories.filter((s) => s.categories?.some((c) => c._id === selectedCat))
  }, [stories, selectedCat])

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[#1976D2] mb-1">
          <FiGrid className="w-3.5 h-3.5" />
          <span>Khám phá theo thể loại</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Kho Thể Loại Truyện</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Chọn thể loại yêu thích để lọc nhanh các tác phẩm đã được kiểm duyệt
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCat('all')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
            selectedCat === 'all' ? 'bg-[#1976D2] text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FiTag className="w-3.5 h-3.5" />
          <span>Tất cả ({stories.length})</span>
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id}
            type="button"
            onClick={() => setSelectedCat(cat._id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              selectedCat === cat._id
                ? 'bg-[#1976D2] text-white'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span>{cat.name}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-sm text-slate-400">
          Đang tải danh sách truyện...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-sm text-slate-400">
          Chưa có truyện nào thuộc thể loại này.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map((story) => (
            <Link
              key={story._id}
              to={`/stories/${story._id}`}
              className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
            >
              <div className="h-44 bg-slate-900 overflow-hidden">
                {story.coverImage ? (
                  <img src={story.coverImage} alt={story.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#1976D2] to-[#7C4DFF] flex items-center justify-center p-4 text-center text-white font-bold text-sm">
                    {story.title}
                  </div>
                )}
              </div>
              <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm line-clamp-1">{story.title}</h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{story.description}</p>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100">
                  <span className="inline-flex items-center gap-1">
                    <FiBookOpen className="w-3 h-3" /> {story.chapterCount || 0} chương
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <FiEye className="w-3 h-3" /> {Number(story.viewCount || 0).toLocaleString('vi-VN')}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default Explore
