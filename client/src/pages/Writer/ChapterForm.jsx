import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  createWriterChapter,
  getWriterChapterById,
  getWriterChapters,
  updateWriterChapter,
} from '../../services/writer.service'

const PAID_CHAPTER_PRICE_ERROR = 'Giá bán chương trả phí tối thiểu phải từ 100 Xu trở lên và là số nguyên.'

const ChapterForm = () => {
  const { storyId, chapterId } = useParams()
  const isEditMode = Boolean(chapterId)
  const navigate = useNavigate()

  const [storyTitle, setStoryTitle] = useState('')
  const [chapterNumber, setChapterNumber] = useState('')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [isFree, setIsFree] = useState(true)
  const [price, setPrice] = useState(0)

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      setError('')
      try {
        if (isEditMode) {
          const data = await getWriterChapterById(storyId, chapterId)
          setStoryTitle(data?.story?.title || '')
          const ch = data?.chapter
          if (ch) {
            setChapterNumber(String(ch.chapterNumber || 1))
            setTitle(ch.title || '')
            setContent(ch.content || '')
            setIsFree(Boolean(ch.isFree))
            setPrice(ch.price || 0)
          }
        } else {
          const data = await getWriterChapters(storyId)
          setStoryTitle(data?.story?.title || '')
          const list = Array.isArray(data?.chapters) ? data.chapters : []
          const maxNum = list.reduce((max, c) => Math.max(max, c.chapterNumber || 0), 0)
          setChapterNumber(String(maxNum + 1))
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Không thể tải dữ liệu chương.')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [isEditMode, storyId, chapterId])

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0

  const handleSave = async (submitForReview = false) => {
    setError('')
    const numericPrice = Number(price)
    if (!isFree && (!Number.isInteger(numericPrice) || numericPrice < 100)) {
      setError(PAID_CHAPTER_PRICE_ERROR)
      return
    }

    if (!title.trim() || !content.trim()) {
      setError('Vui lòng nhập đầy đủ Tên chương và Nội dung chương.')
      return
    }

    setSubmitting(true)
    try {
      const payload = {
        chapterNumber: Number(chapterNumber) || undefined,
        title: title.trim(),
        content: content.trim(),
        isFree,
        price: isFree ? 0 : numericPrice,
      }

      if (isEditMode) {
        await updateWriterChapter(storyId, chapterId, payload)
      } else {
        await createWriterChapter(storyId, { ...payload, submitForReview })
      }
      navigate(`/writer/stories/${storyId}/chapters`)
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Lưu chương thất bại.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-sm text-slate-400">
        Đang tải trình soạn thảo chương...
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Link
          to={`/writer/stories/${storyId}/chapters`}
          className="text-xs font-semibold text-[#1976D2] hover:underline"
        >
          ← Quay lại Danh sách chương
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 mt-1">
          {isEditMode ? 'Chỉnh sửa chương truyện' : 'Viết chương mới'}
          {storyTitle ? ` — ${storyTitle}` : ''}
        </h1>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-600">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Số thứ tự chương <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min={1}
              required
              value={chapterNumber}
              onChange={(e) => setChapterNumber(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#1976D2] text-sm font-semibold"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Tên chương <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Khởi đầu con đường kiếm đạo"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#1976D2] text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Loại chương</label>
            <select
              value={isFree ? 'free' : 'paid'}
              onChange={(e) => setIsFree(e.target.value === 'free')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 focus:outline-none focus:border-[#1976D2]"
            >
              <option value="free">Miễn phí</option>
              <option value="paid">Trả phí (VIP)</option>
            </select>
          </div>

          {!isFree && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Giá mở khóa (Xu, tối thiểu 100)</label>
              <input
                type="number"
                min={100}
                step={1}
                required
                value={price}
                onChange={(e) => {
                  setPrice(e.target.value)
                  if (error === PAID_CHAPTER_PRICE_ERROR) setError('')
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#1976D2] text-sm"
              />
              <p className="mt-1.5 text-[11px] text-slate-500">Nhập số nguyên từ 100 Xu trở lên.</p>
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Nội dung chương <span className="text-rose-500">*</span>
            </label>
            <span className="text-[11px] font-semibold text-[#1976D2]">
              {wordCount.toLocaleString('vi-VN')} từ
            </span>
          </div>
          <textarea
            rows={14}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Nhập nội dung chương truyện tại đây..."
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#1976D2] text-sm leading-relaxed"
          />
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
          <Link
            to={`/writer/stories/${storyId}/chapters`}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Hủy bỏ
          </Link>

          {isEditMode ? (
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleSave(false)}
              className="px-5 py-2.5 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSave(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer"
              >
                Lưu bản nháp
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSave(true)}
                className="px-5 py-2.5 rounded-xl bg-[#7C4DFF] hover:bg-violet-700 text-white text-xs font-semibold shadow-xs transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Đang gửi...' : 'Tạo & Gửi duyệt'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default ChapterForm
