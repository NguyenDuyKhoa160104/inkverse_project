import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiBookOpen, FiBookmark, FiTrash2 } from 'react-icons/fi'
import { getSavedLibrary, toggleSaveStoryToLibrary } from '../../services/reader.service'

const Library = () => {
  const [stories, setStories] = useState(() => getSavedLibrary())

  useEffect(() => {
    const sync = () => setStories(getSavedLibrary())
    window.addEventListener('library-change', sync)
    return () => window.removeEventListener('library-change', sync)
  }, [])

  const handleRemove = (story) => {
    toggleSaveStoryToLibrary(story)
    setStories(getSavedLibrary())
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[#1976D2] mb-1">
          <FiBookmark className="w-3.5 h-3.5" />
          <span>Tủ sách cá nhân</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Truyện Đã Lưu ({stories.length})</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Theo dõi nhanh các bộ truyện bạn đã đánh dấu để đọc tiếp bất cứ lúc nào
        </p>
      </div>

      {stories.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-3">
          <FiBookmark className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-700">Tủ sách của bạn đang trống</p>
          <p className="text-xs text-slate-400">
            Hãy bấm nút "Tủ sách" ở trang chủ hoặc trang chi tiết truyện để lưu lại tác phẩm yêu thích.
          </p>
          <Link
            to="/"
            className="inline-block px-4 py-2 rounded-xl bg-[#1976D2] text-white text-xs font-semibold hover:bg-blue-700"
          >
            Khám phá truyện ngay
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {stories.map((story) => (
            <div
              key={story._id}
              className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs flex flex-col"
            >
              <Link to={`/stories/${story._id}`} className="h-44 bg-slate-900 overflow-hidden block">
                {story.coverImage ? (
                  <img src={story.coverImage} alt={story.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#1976D2] to-[#7C4DFF] flex items-center justify-center p-4 text-center text-white font-bold text-sm">
                    {story.title}
                  </div>
                )}
              </Link>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <Link to={`/stories/${story._id}`} className="font-bold text-slate-900 hover:text-[#1976D2] text-sm line-clamp-1">
                    {story.title}
                  </Link>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{story.description}</p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <Link
                    to={`/stories/${story._id}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-xs font-semibold"
                  >
                    <FiBookOpen className="w-3.5 h-3.5" />
                    <span>Đọc tiếp</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleRemove(story)}
                    className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                    title="Bỏ khỏi tủ sách"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Library
