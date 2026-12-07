import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiBookOpen, FiBookmark, FiTrash2 } from 'react-icons/fi'
import { getReaderLibrary, getSavedLibrary, removeStoryFromLibrary } from '../../services/reader.service'

const Library = () => {
  const [stories, setStories] = useState(() => getSavedLibrary())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refreshLibrary = useCallback(async () => {
    try {
      const library = await getReaderLibrary()
      setStories(library)
      setError('')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Không thể tải Tủ sách.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshLibrary()
    const sync = () => setStories(getSavedLibrary())
    window.addEventListener('library-change', sync)
    return () => window.removeEventListener('library-change', sync)
  }, [refreshLibrary])

  const handleRemove = async (story) => {
    if (!window.confirm(`Bạn có chắc muốn gỡ “${story.title}” khỏi Tủ sách yêu thích?`)) return
    try {
      await removeStoryFromLibrary(story._id)
      setStories(getSavedLibrary())
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Không thể gỡ truyện khỏi Tủ sách.')
    }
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

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

      {loading && stories.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-400">Đang tải Tủ sách...</div>
      ) : stories.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-3">
          <FiBookmark className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-700">Tủ sách của bạn đang trống</p>
          <p className="text-xs text-slate-400">
            Hãy bấm nút yêu thích ở trang chủ hoặc trang chi tiết truyện để lưu lại tác phẩm.
          </p>
          <Link to="/" className="inline-block px-4 py-2 rounded-xl bg-[#1976D2] text-white text-xs font-semibold hover:bg-blue-700">
            Khám phá truyện ngay
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {stories.map((story) => (
            <div key={story._id} className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs flex flex-col">
              <Link to={`/stories/${story._id}`} className="relative h-44 bg-slate-900 overflow-hidden block">
                {story.hasNewChapter && (
                  <span className="absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-2.5 py-1 text-[10px] font-bold text-white shadow-lg">
                    <span className="h-2 w-2 rounded-full bg-white" /> Chương mới
                  </span>
                )}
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
                    to={story.hasNewChapter && story.latestChapter
                      ? `/stories/${story._id}/chapters/${story.latestChapter._id}`
                      : `/stories/${story._id}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-xs font-semibold"
                  >
                    <FiBookOpen className="w-3.5 h-3.5" />
                    <span>{story.hasNewChapter ? 'Đọc chương mới' : 'Đọc tiếp'}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleRemove(story)}
                    className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                    title="Bỏ lưu"
                    aria-label={`Bỏ lưu ${story.title}`}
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
