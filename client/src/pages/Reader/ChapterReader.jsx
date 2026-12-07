import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { FiArrowLeft, FiArrowRight, FiCheckCircle, FiList, FiLock, FiMinus, FiSettings, FiStar, FiPlus } from 'react-icons/fi'
import {
  createChapterReview,
  getChapterReviews,
  getCurrentReader,
  getReaderChapterContent,
  purchaseReaderChapter,
  updateCurrentReader,
} from '../../services/reader.service'

const READER_SETTINGS_KEY = 'readerDisplaySettings'
const FONT_OPTIONS = [
  { id: 'sans', label: 'Không chân', family: 'Inter, ui-sans-serif, system-ui, sans-serif' },
  { id: 'serif', label: 'Có chân', family: 'Georgia, "Times New Roman", serif' },
]
const THEME_OPTIONS = [
  { id: 'light', label: 'Nền sáng', background: '#ffffff', color: '#1e293b', border: '#e2e8f0' },
  { id: 'sepia', label: 'Nền vàng dịu mắt (Sepia)', background: '#f4ecd8', color: '#5b4636', border: '#e4d7b8' },
  { id: 'dark', label: 'Nền tối (Dark Mode)', background: '#1e293b', color: '#e2e8f0', border: '#334155' },
]
const DEFAULT_READER_SETTINGS = { font: 'sans', fontSize: 18, theme: 'light' }

const readReaderSettings = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(READER_SETTINGS_KEY) || '{}')
    const savedFontSize = Number(saved.fontSize)
    return {
      font: FONT_OPTIONS.some((option) => option.id === saved.font) ? saved.font : DEFAULT_READER_SETTINGS.font,
      fontSize: saved.fontSize !== undefined && saved.fontSize !== null && saved.fontSize !== '' && Number.isFinite(savedFontSize)
        ? Math.min(32, Math.max(14, savedFontSize))
        : DEFAULT_READER_SETTINGS.fontSize,
      theme: THEME_OPTIONS.some((option) => option.id === saved.theme) ? saved.theme : DEFAULT_READER_SETTINGS.theme,
    }
  } catch {
    return DEFAULT_READER_SETTINGS
  }
}

const ChapterReader = () => {
  const { storyId, chapterId } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [readerSettings, setReaderSettings] = useState(readReaderSettings)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [unlocking, setUnlocking] = useState(false)
  const [unlockError, setUnlockError] = useState('')
  const [isUnlockDialogOpen, setIsUnlockDialogOpen] = useState(true)

  // Chapter Review state (1 review per chapter per reader)
  const [reviews, setReviews] = useState([])
  const [avgRating, setAvgRating] = useState(0)
  const [totalReviews, setTotalReviews] = useState(0)
  const [hasReviewed, setHasReviewed] = useState(false)
  const [myRating, setMyRating] = useState(5)
  const [myComment, setMyComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(READER_SETTINGS_KEY, JSON.stringify(readerSettings))
    } catch {
      // Keep reading preferences available for this session if storage is unavailable.
    }
  }, [readerSettings])

  const updateReaderSetting = (key, value) => {
    setReaderSettings((current) => ({ ...current, [key]: value }))
  }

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
        setIsUnlockDialogOpen(Boolean(res?.locked && getCurrentReader()))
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
  const currentReader = getCurrentReader()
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
      setIsUnlockDialogOpen(false)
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
            <button
              type="button"
              onClick={() => setIsSettingsOpen((open) => !open)}
              aria-expanded={isSettingsOpen}
              aria-controls="reader-display-settings"
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                isSettingsOpen
                  ? 'border-blue-200 bg-blue-50 text-[#1976D2]'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <FiSettings className="h-4 w-4" />
              Tùy chỉnh đọc
            </button>
          )}
        </div>

        {!locked && isSettingsOpen && (
          <div id="reader-display-settings" className="grid gap-5 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-3">
            <section aria-labelledby="reader-font-heading">
              <h2 id="reader-font-heading" className="mb-2 text-xs font-bold text-slate-700">Kiểu font chữ</h2>
              <div className="flex flex-wrap gap-2">
                {FONT_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={readerSettings.font === option.id}
                    onClick={() => updateReaderSetting('font', option.id)}
                    style={{ fontFamily: option.family }}
                    className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
                      readerSettings.font === option.id
                        ? 'border-[#1976D2] bg-blue-50 text-[#1976D2]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </section>

            <section aria-labelledby="reader-size-heading">
              <h2 id="reader-size-heading" className="mb-2 text-xs font-bold text-slate-700">Kích thước chữ</h2>
              <div className="inline-flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-1.5">
                <button
                  type="button"
                  aria-label="Giảm cỡ chữ"
                  disabled={readerSettings.fontSize <= 14}
                  onClick={() => updateReaderSetting('fontSize', Math.max(14, readerSettings.fontSize - 1))}
                  className="rounded-md p-1.5 text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <FiMinus className="h-4 w-4" />
                </button>
                <span aria-live="polite" className="min-w-12 text-center text-sm font-semibold text-slate-700">
                  {readerSettings.fontSize} px
                </span>
                <button
                  type="button"
                  aria-label="Tăng cỡ chữ"
                  disabled={readerSettings.fontSize >= 32}
                  onClick={() => updateReaderSetting('fontSize', Math.min(32, readerSettings.fontSize + 1))}
                  className="rounded-md p-1.5 text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <FiPlus className="h-4 w-4" />
                </button>
              </div>
            </section>

            <section aria-labelledby="reader-theme-heading" className="sm:col-span-2 lg:col-span-1">
              <h2 id="reader-theme-heading" className="mb-2 text-xs font-bold text-slate-700">Chế độ màu nền</h2>
              <div className="flex flex-wrap gap-2">
                {THEME_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={readerSettings.theme === option.id}
                    onClick={() => updateReaderSetting('theme', option.id)}
                    className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors ${
                      readerSettings.theme === option.id
                        ? 'border-[#1976D2] bg-blue-50 text-[#1976D2]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: option.background, borderColor: option.border }}
                      className="h-4 w-4 rounded-full border"
                    />
                    {option.label}
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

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
              {currentReader ? `Chương VIP • Cần mở khóa (${chapter.price} Xu)` : 'Đăng nhập để mở khóa chương'}
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              {currentReader
                ? (message || `Đây là chương trả phí, cần ${chapter.price} Xu để mở khóa.`)
                : 'Vui lòng đăng nhập để mua và đọc chương trả phí này.'}
            </p>
          </div>
          {currentReader && (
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
          )}
          {!currentReader && (
            <button
              type="button"
              onClick={() => {
                sessionStorage.setItem('readerLockNotice', 'Vui lòng đăng nhập để mở khóa chương trả phí.')
                navigate('/login')
              }}
              className="px-5 py-2.5 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              Đăng nhập để tiếp tục
            </button>
          )}
          {currentReader && unlockError && <p className="mx-auto max-w-md text-xs text-rose-600">{unlockError}</p>}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {currentReader && (
              <button
                type="button"
                onClick={() => {
                  setUnlockError('')
                  setIsUnlockDialogOpen(true)
                }}
                className="px-5 py-2.5 rounded-xl bg-[#7C4DFF] hover:bg-violet-700 text-white text-xs font-semibold shadow-xs transition-colors"
              >
                Mở khóa chương
              </button>
            )}
            <Link
              to={`/stories/${storyId}`}
              className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              Quay lại danh sách chương
            </Link>
          </div>
          {currentReader && isUnlockDialogOpen && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
              role="presentation"
            >
              <section
                aria-labelledby="unlock-dialog-title"
                aria-modal="true"
                className="w-full max-w-md space-y-5 rounded-2xl bg-white p-6 text-left shadow-xl"
                role="dialog"
              >
                <div className="space-y-1">
                  <h2 id="unlock-dialog-title" className="text-lg font-bold text-slate-900">Xác nhận mở khóa chương</h2>
                  <p className="text-sm text-slate-600">
                    Mở khóa Chương {chapter.chapterNumber} với giá {chapterPrice.toLocaleString('vi-VN')} Xu?
                  </p>
                </div>
                <div className="rounded-xl border border-violet-100 bg-violet-50/70 px-4 py-3 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-slate-600">Số dư ví</span>
                    <strong className="text-[#7C4DFF]">{walletBalance.toLocaleString('vi-VN')} Xu</strong>
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-3">
                    <span className="text-slate-600">Giá mở khóa</span>
                    <strong className="text-slate-800">{chapterPrice.toLocaleString('vi-VN')} Xu</strong>
                  </div>
                </div>
                {!canAffordChapter ? (
                  <div className="space-y-3">
                    <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700" role="alert">
                      Số dư không đủ
                    </p>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setIsUnlockDialogOpen(false)}
                        className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Hủy
                      </button>
                      <Link
                        to="/topup"
                        className="rounded-xl bg-[#1976D2] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                      >
                        Nạp thêm tiền
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsUnlockDialogOpen(false)}
                      className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Hủy
                    </button>
                    <button
                      type="button"
                      onClick={handleUnlockChapter}
                      disabled={unlocking}
                      className="rounded-xl bg-[#7C4DFF] px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-wait disabled:opacity-60"
                    >
                      {unlocking ? 'Đang mở khóa...' : 'Xác nhận mua'}
                    </button>
                  </div>
                )}
                {unlockError && <p className="text-sm text-rose-600" role="alert">{unlockError}</p>}
              </section>
            </div>
          )}
        </div>
      ) : (
        <>
          <article
            style={{
              fontSize: `${readerSettings.fontSize}px`,
              fontFamily: FONT_OPTIONS.find((option) => option.id === readerSettings.font)?.family,
              backgroundColor: THEME_OPTIONS.find((option) => option.id === readerSettings.theme)?.background,
              color: THEME_OPTIONS.find((option) => option.id === readerSettings.theme)?.color,
              borderColor: THEME_OPTIONS.find((option) => option.id === readerSettings.theme)?.border,
            }}
            className="rounded-2xl border p-6 shadow-xs leading-relaxed whitespace-pre-line transition-colors duration-200 sm:p-10"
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
