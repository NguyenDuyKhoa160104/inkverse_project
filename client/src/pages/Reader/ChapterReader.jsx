import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FiArrowLeft, FiArrowRight, FiCheckCircle, FiList, FiLock, FiStar } from 'react-icons/fi'
import {
  createChapterReview,
  getChapterReviews,
  getCurrentReader,
  getReaderChapterContent,
  purchaseReaderChapter,
  updateCurrentReader,
} from '../../services/reader.service'

const ChapterReader = () => {
  const { storyId, chapterId } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [fontSize, setFontSize] = useState(17)
  const [unlocking, setUnlocking] = useState(false)
  const [unlockError, setUnlockError] = useState('')

  // Chapter Review state (1 review per chapter per reader)
  const [reviews, setReviews] = useState([])
  const [avgRating, setAvgRating] = useState(0)
  const [totalReviews, setTotalReviews] = useState(0)
  const [hasReviewed, setHasReviewed] = useState(false)
  const [myRating, setMyRating] = useState(5)
  const [myComment, setMyComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadChapterReviews = useCallback(async () => {
    try {
      const res = await getChapterReviews(storyId, chapterId)
      setReviews(Array.isArray(res?.reviews) ? res.reviews : [])
      setAvgRating(res?.averageRating || 0)
      setTotalReviews(res?.totalReviews || 0)
      setHasReviewed(Boolean(res?.hasReviewed))
    } catch {
      // ignore if error
    }
  }, [storyId, chapterId])

  useEffect(() => {
    const fetchChapter = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await getReaderChapterContent(storyId, chapterId)
        setData(res)
        if (typeof res?.walletBalance === 'number' && getCurrentReader()) {
          updateCurrentReader({ walletBalance: res.walletBalance })
        }
        if (!res?.locked) {
          await loadChapterReviews()
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Không thể tải nội dung chương.')
      } finally {
        setLoading(false)
      }
    }

    fetchChapter()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [storyId, chapterId, loadChapterReviews])

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (hasReviewed) return
    setSubmitting(true)
    try {
      await createChapterReview(storyId, chapterId, {
        rating: myRating,
        comment: myComment,
      })
      setMyComment('')
      setHasReviewed(true)
      await loadChapterReviews()
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể gửi đánh giá chương.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-sm text-slate-400">
        Đang tải nội dung chương...
      </div>
    )
  }

  if (error || !data?.chapter) {
    return (
      <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-3">
        <p className="text-sm font-semibold text-rose-600">{error || 'Không tìm thấy chương.'}</p>
        <Link to={`/stories/${storyId}`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1976D2] hover:underline">
          <FiArrowLeft className="w-3.5 h-3.5" />
          <span>Quay lại Danh sách chương</span>
        </Link>
      </div>
    )
  }

  const { story, chapter, locked, message, prevChapterId, nextChapterId } = data
  const walletBalance = Number(data.walletBalance || 0)
  const chapterPrice = Number(chapter.price || 0)
  const canAffordChapter = walletBalance >= chapterPrice

  const renderNavigation = () => (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {prevChapterId ? (
        <Link
          to={`/stories/${storyId}/chapters/${prevChapterId}`}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
        >
          <FiArrowLeft className="w-3.5 h-3.5" />
          <span>Chương trước</span>
        </Link>
      ) : (
        <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-100 bg-slate-50 text-xs font-medium text-slate-300">
          <FiArrowLeft className="w-3.5 h-3.5" />
          <span>Chương trước</span>
        </span>
      )}

      <Link
        to={`/stories/${storyId}`}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1976D2] text-xs font-semibold transition-colors"
      >
        <FiList className="w-3.5 h-3.5" />
        <span>Mục lục</span>
      </Link>

      {nextChapterId ? (
        <Link
          to={`/stories/${storyId}/chapters/${nextChapterId}`}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
        >
          <span>Chương sau</span>
          <FiArrowRight className="w-3.5 h-3.5" />
        </Link>
      ) : (
        <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-100 bg-slate-50 text-xs font-medium text-slate-300">
          <span>Chương sau</span>
          <FiArrowRight className="w-3.5 h-3.5" />
        </span>
      )}
    </div>
  )

  const handleUnlockChapter = async () => {
    if (unlocking) return
    setUnlocking(true)
    setUnlockError('')

    try {
      const result = await purchaseReaderChapter(storyId, chapterId)
      if (typeof result?.walletBalance === 'number') {
        updateCurrentReader({ walletBalance: result.walletBalance })
      }

      const refreshed = await getReaderChapterContent(storyId, chapterId)
      setData(refreshed)
      if (!refreshed?.locked) await loadChapterReviews()
    } catch (err) {
      const response = err.response?.data
      if (typeof response?.walletBalance === 'number') {
        updateCurrentReader({ walletBalance: response.walletBalance })
        setData((current) => current ? { ...current, walletBalance: response.walletBalance } : current)
      }
      setUnlockError(response?.message || err.message || 'Không thể mở khóa chương lúc này.')
    } finally {
      setUnlocking(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Top Breadcrumb & Font Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link to={`/stories/${storyId}`} className="text-xs font-semibold text-[#1976D2] hover:underline">
              {story?.title || 'Chi tiết truyện'}
            </Link>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              Chương {chapter.chapterNumber}: {chapter.title}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              {Number(chapter.wordCount || 0).toLocaleString('vi-VN')} từ
            </p>
          </div>

          {!locked && (
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl p-1 text-xs">
              <span className="px-2 text-slate-400 font-medium">Cỡ chữ:</span>
              {[15, 17, 19, 21].map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setFontSize(size)}
                  className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                    fontSize === size ? 'bg-white text-[#1976D2] shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          )}
        </div>

        {renderNavigation()}
      </div>

      {/* Chapter Content OR Locked VIP Paywall */}
      {locked ? (
        <div className="bg-white rounded-2xl border border-violet-200 p-10 text-center shadow-xs space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-violet-50 text-[#7C4DFF] flex items-center justify-center mx-auto">
            <FiLock className="w-7 h-7" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="text-lg font-bold text-slate-900">
              Chương VIP • Cần mở khóa ({chapter.price} Xu)
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              {message || 'Đây là chương trả phí. Tính năng mua và mở khóa chương sẽ được cập nhật ở phiên bản tiếp theo.'}
            </p>
          </div>
          <div className="mx-auto max-w-sm rounded-xl border border-violet-100 bg-violet-50/70 px-4 py-3 text-left">
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="font-medium text-slate-600">Số dư ví</span>
              <strong className="text-[#7C4DFF]">{walletBalance.toLocaleString('vi-VN')} Xu</strong>
            </div>
            <div className="mt-1 flex items-center justify-between gap-3 text-xs">
              <span className="font-medium text-slate-600">Giá mở khóa</span>
              <strong className="text-slate-800">{chapterPrice.toLocaleString('vi-VN')} Xu</strong>
            </div>
          </div>
          {unlockError && <p className="mx-auto max-w-md text-xs text-rose-600">{unlockError}</p>}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {canAffordChapter ? (
              <button
                type="button"
                onClick={handleUnlockChapter}
                disabled={unlocking}
                className="px-5 py-2.5 rounded-xl bg-[#7C4DFF] hover:bg-violet-700 text-white text-xs font-semibold shadow-xs transition-colors disabled:cursor-wait disabled:opacity-60"
              >
                {unlocking ? 'Đang mở khóa...' : `Mở khóa bằng ${chapterPrice.toLocaleString('vi-VN')} Xu`}
              </button>
            ) : (
              <Link
                to="/topup"
                className="px-5 py-2.5 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
              >
                Nạp Xu để tiếp tục
              </Link>
            )}
            <Link
              to={`/stories/${storyId}`}
              className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              Quay lại danh sách chương
            </Link>
          </div>
        </div>
      ) : (
        <>
          <article
            style={{ fontSize: `${fontSize}px` }}
            className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-10 shadow-xs text-slate-800 leading-relaxed whitespace-pre-line"
          >
            {chapter.content}
          </article>

          {/* Bottom Navigation */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
            {renderNavigation()}
          </div>

          {/* Chapter Review Section (1 review per chapter) */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 inline-flex items-center gap-2">
                <FiStar className="w-4 h-4 text-amber-500" />
                <span>Đánh giá Chương {chapter.chapterNumber} ({totalReviews})</span>
              </h2>
              {avgRating > 0 && (
                <span className="text-sm font-bold text-amber-500">{avgRating} / 5.0</span>
              )}
            </div>

            {hasReviewed ? (
              <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#2E7D32]">
                <FiCheckCircle className="w-4 h-4 shrink-0" />
                <span>Bạn đã đánh giá chương này rồi (mỗi chương chỉ được đánh giá 1 lần).</span>
              </div>
            ) : (
              <form
                onSubmit={handleReviewSubmit}
                className="space-y-3 p-4 rounded-xl bg-slate-50 border border-slate-200/70"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Chấm điểm chương này (chỉ đánh giá 1 lần):
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setMyRating(star)}
                        className="p-0.5 cursor-pointer"
                      >
                        <FiStar
                          className={`w-5 h-5 transition-colors ${
                            star <= myRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={myComment}
                  onChange={(e) => setMyComment(e.target.value)}
                  placeholder="Cảm nhận của bạn về chương này..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:border-[#7C4DFF]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-[#7C4DFF] hover:bg-violet-700 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Đang gửi...' : 'Gửi đánh giá chương'}
                </button>
              </form>
            )}

            <div className="space-y-3">
              {reviews.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-3">
                  Chưa có đánh giá nào cho chương này.
                </p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev._id} className="p-3.5 rounded-xl border border-slate-100 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800">
                        {rev.readerId?.fullName || 'Độc giả'}
                      </span>
                      <div className="flex items-center gap-0.5">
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
                        <strong className="text-[#7C4DFF]">Tác giả: </strong>
                        {rev.writerReply}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}

      {locked && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          {renderNavigation()}
        </div>
      )}
    </div>
  )
}

export default ChapterReader
