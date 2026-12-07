import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  FiArrowLeft,
  FiBookOpen,
  FiBookmark,
  FiEye,
  FiLock,
  FiMessageSquare,
  FiSend,
  FiStar,
  FiTrash2,
  FiUser,
} from 'react-icons/fi'
import {
  createStoryComment,
  deleteReaderComment,
  getCurrentReader,
  getReaderLibrary,
  getReaderStoryDetail,
  getStoryComments,
  getStoryReviews,
  removeStoryFromLibrary,
  saveStoryToLibrary,
} from '../../services/reader.service'

const StoryDetail = () => {
  const { storyId } = useParams()
  const navigate = useNavigate()
  const currentReader = getCurrentReader()

  const [story, setStory] = useState(null)
  const [chapters, setChapters] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  // Reviews & Comments state
  const [reviews, setReviews] = useState([])
  const [avgRating, setAvgRating] = useState(0)
  const [totalReviews, setTotalReviews] = useState(0)

  const [comments, setComments] = useState([])
  const [commentText, setCommentText] = useState('')
  const [commentSubmitting, setCommentSubmitting] = useState(false)
  const [commentError, setCommentError] = useState('')

  const loadInteractions = useCallback(async () => {
    try {
      const [revRes, comRes] = await Promise.all([
        getStoryReviews(storyId),
        getStoryComments(storyId),
      ])
      setReviews(Array.isArray(revRes?.reviews) ? revRes.reviews : [])
      setAvgRating(revRes?.averageRating || 0)
      setTotalReviews(revRes?.totalReviews || 0)
      setComments(Array.isArray(comRes?.comments) ? comRes.comments : [])
    } catch {
      // ignore if unauthorized or empty
    }
  }, [storyId])

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true)
      setError('')
      try {
        const data = await getReaderStoryDetail(storyId)
        setStory(data?.story || null)
        setChapters(Array.isArray(data?.chapters) ? data.chapters : [])
        if (currentReader) {
          try {
            const library = await getReaderLibrary()
            setSaved(library.some((item) => item._id === storyId))
          } catch {
            setSaved(false)
          }
        }
        await loadInteractions()
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Không thể tải thông tin truyện.')
      } finally {
        setLoading(false)
      }
    }

    fetchDetail()
  }, [storyId, loadInteractions])

  const handleToggleSave = async () => {
    if (!story) return
    if (!currentReader) {
      sessionStorage.setItem('readerLockNotice', 'Vui lòng đăng nhập để lưu truyện yêu thích.')
      navigate('/login')
      return
    }
    if (saved && !window.confirm(`Bạn có chắc muốn gỡ “${story.title}” khỏi Tủ sách yêu thích?`)) return
    try {
      if (saved) await removeStoryFromLibrary(story._id)
      else await saveStoryToLibrary(story)
      setSaved(!saved)
    } catch (requestError) {
      alert(requestError.response?.data?.message || 'Không thể cập nhật Tủ sách.')
    }
  }

  const handleChapterClick = (event, chapter) => {
    const isFree = Boolean(chapter.isFree) || (chapter.price || 0) === 0
    if (currentReader || isFree) return

    event.preventDefault()
    sessionStorage.setItem('readerLockNotice', 'Vui lòng đăng nhập để mở khóa chương trả phí.')
    navigate('/login')
  }

  const handleSubmitComment = async (e) => {
    e.preventDefault()
    if (!commentText.trim()) {
      setCommentError('Vui lòng nhập nội dung')
      return
    }
    setCommentError('')
    setCommentSubmitting(true)
    try {
      await createStoryComment(storyId, { content: commentText.trim() })
      setCommentText('')
      await loadInteractions()
    } catch (err) {
      setCommentError(err.response?.data?.message || 'Không thể gửi bình luận.')
    } finally {
      setCommentSubmitting(false)
    }
  }

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Xóa bình luận này?')) return
    try {
      await deleteReaderComment(commentId)
      await loadInteractions()
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể xóa bình luận.')
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-sm text-slate-400">
        Đang tải thông tin truyện...
      </div>
    )
  }

  if (error || !story) {
    return (
      <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-3">
        <p className="text-sm font-semibold text-rose-600">{error || 'Không tìm thấy truyện.'}</p>
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1976D2] hover:underline">
          <FiArrowLeft className="w-3.5 h-3.5" />
          <span>Quay lại Trang chủ</span>
        </Link>
      </div>
    )
  }

  const firstChapter = chapters[0]

  return (
    <div className="space-y-6">
      <div>
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1976D2] hover:underline">
          <FiArrowLeft className="w-3.5 h-3.5" />
          <span>Quay lại Khám phá truyện</span>
        </Link>
      </div>

      {/* Story Info Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col md:flex-row gap-6">
        <div className="w-44 h-60 rounded-2xl overflow-hidden bg-slate-900 shrink-0 mx-auto md:mx-0 shadow-sm">
          {story.coverImage ? (
            <img src={story.coverImage} alt={story.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#1976D2] to-[#7C4DFF] flex items-center justify-center p-4 text-center">
              <span className="text-white font-bold text-base">{story.title}</span>
            </div>
          )}
        </div>

        <div className="flex-1 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold text-white ${
                  story.isCompleted ? 'bg-[#1976D2]' : 'bg-[#2E7D32]'
                }`}
              >
                {story.isCompleted ? 'Hoàn thành' : 'Đang ra'}
              </span>
              {story.categories?.map((cat) => (
                <span
                  key={cat._id}
                  className="px-2.5 py-0.5 rounded-md bg-blue-50 text-[#1976D2] text-[11px] font-semibold"
                >
                  {cat.name}
                </span>
              ))}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{story.title}</h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <FiUser className="w-3.5 h-3.5 text-slate-400" />
                Tác giả: <strong className="text-slate-700">{story.writer?.penName || 'Ẩn danh'}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FiBookOpen className="w-3.5 h-3.5 text-slate-400" />
                {chapters.length} chương
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FiEye className="w-3.5 h-3.5 text-slate-400" />
                {Number(story.viewCount || 0).toLocaleString('vi-VN')} lượt đọc
              </span>
              <span className="inline-flex items-center gap-1 text-amber-500 font-semibold">
                <FiStar className="w-3.5 h-3.5 fill-amber-400" />
                {avgRating > 0 ? `${avgRating}/5 (${totalReviews} đánh giá)` : 'Chưa có đánh giá'}
              </span>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {story.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {firstChapter ? (
              <Link
                to={`/stories/${story._id}/chapters/${firstChapter._id}`}
                onClick={(event) => handleChapterClick(event, firstChapter)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
              >
                <FiBookOpen className="w-4 h-4" />
                <span>Đọc từ Chương {firstChapter.chapterNumber}</span>
              </Link>
            ) : (
              <span className="px-4 py-2 rounded-xl bg-slate-100 text-slate-400 text-xs font-medium">
                Chưa có chương nào được duyệt
              </span>
            )}

            <button
              type="button"
              onClick={handleToggleSave}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                saved
                  ? 'bg-violet-50 border-violet-200 text-[#7C4DFF]'
                  : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
              }`}
            >
              <FiBookmark className={`w-4 h-4 ${saved ? 'fill-[#7C4DFF]' : ''}`} />
              <span>{saved ? 'Đã yêu thích' : 'Thêm vào yêu thích'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Chapters List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          Danh sách chương ({chapters.length})
        </h2>

        {chapters.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center">
            Truyện hiện chưa có chương nào được phát hành.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {chapters.map((chapter) => {
              const isFree = Boolean(chapter.isFree) || (chapter.price || 0) === 0
              return (
                <Link
                  key={chapter._id}
                  to={`/stories/${story._id}/chapters/${chapter._id}`}
                  onClick={(event) => handleChapterClick(event, chapter)}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200/70 hover:border-[#1976D2] hover:bg-blue-50/30 transition-all"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-800 truncate">
                      Chương {chapter.chapterNumber}: {chapter.title}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {Number(chapter.wordCount || 0).toLocaleString('vi-VN')} từ
                    </div>
                  </div>

                  {isFree ? (
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-[#2E7D32] border border-emerald-200 text-[11px] font-semibold shrink-0">
                      Miễn phí
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-violet-50 text-[#7C4DFF] border border-violet-200 text-[11px] font-semibold shrink-0">
                      <FiLock className="w-3 h-3" />
                      <span>{chapter.price} Xu</span>
                    </span>
                  )}
                </Link>
              )
            })}
          </div>
        )}
      </div>

      {/* Reviews & Comments Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Reviews */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 inline-flex items-center gap-2">
              <FiStar className="w-4 h-4 text-amber-500" />
              <span>Đánh giá ({totalReviews})</span>
            </h2>
            {avgRating > 0 && (
              <span className="text-sm font-bold text-amber-500">{avgRating} / 5.0</span>
            )}
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-500">
            Đánh giá được tổng hợp từ nhận xét của độc giả sau khi đọc từng chương (mỗi chương chỉ đánh giá 1 lần).
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {reviews.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">Chưa có đánh giá nào.</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev._id} className="p-3.5 rounded-xl border border-slate-100 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-bold text-slate-800 truncate">
                        {rev.readerId?.fullName || 'Độc giả'}
                      </span>
                      {rev.chapterId?.chapterNumber && (
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1976D2] text-[10px] font-semibold shrink-0">
                          Ch. {rev.chapterId.chapterNumber}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <FiStar
                          key={i}
                          className={`w-3 h-3 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                        />
                      ))}
                    </div>
                  </div>
                  {rev.comment && <p className="text-xs text-slate-600">{rev.comment}</p>}
                  {rev.writerReply && (
                    <div className="bg-violet-50/70 border-l-2 border-[#7C4DFF] px-3 py-1.5 text-[11px] text-slate-700 rounded-r-lg">
                      <strong className="text-[#7C4DFF]">Tác giả: </strong>{rev.writerReply}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Comments */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
          <h2 className="text-base font-bold text-slate-900 inline-flex items-center gap-2">
            <FiMessageSquare className="w-4 h-4 text-[#1976D2]" />
            <span>Bình luận ({comments.length})</span>
          </h2>

          <form onSubmit={handleSubmitComment} className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Viết bình luận của bạn về bộ truyện..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#1976D2] text-xs"
            />
            <button
              type="submit"
              disabled={commentSubmitting}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              <FiSend className="w-3.5 h-3.5" />
              <span>Gửi</span>
            </button>
          </form>
          {commentError && <p role="alert" className="-mt-3 text-xs font-medium text-rose-600">{commentError}</p>}

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {comments.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">
                Hãy là người đầu tiên bình luận về truyện này!
              </p>
            ) : (
              comments.map((cmt) => {
                const isOwner = currentReader?._id && cmt.readerId?._id === currentReader._id
                return (
                  <div key={cmt._id} className="p-3.5 rounded-xl border border-slate-100 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          {cmt.readerId?.fullName || 'Độc giả'}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(cmt.createdAt).toLocaleString('vi-VN')}
                        </span>
                      </div>
                      {isOwner && (
                        <button
                          type="button"
                          onClick={() => handleDeleteComment(cmt._id)}
                          className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                          title="Xóa bình luận"
                        >
                          <FiTrash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{cmt.content}</p>
                    {cmt.writerReply && (
                      <div className="bg-blue-50/70 border-l-2 border-[#1976D2] px-3 py-1.5 text-[11px] text-slate-700 rounded-r-lg">
                        <strong className="text-[#1976D2]">Tác giả phản hồi: </strong>{cmt.writerReply}
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default StoryDetail
