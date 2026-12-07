import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  createWriterStory,
  getActiveCategories,
  getWriterStoryById,
  updateWriterStory,
  uploadWriterStoryCover,
} from '../../services/writer.service'

const StoryForm = () => {
  const { storyId } = useParams()
  const isEditMode = Boolean(storyId)
  const navigate = useNavigate()

  const [categories, setCategories] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [coverImage, setCoverImage] = useState('')
  const [coverPreview, setCoverPreview] = useState('')
  const [coverUploading, setCoverUploading] = useState(false)
  const previewObjectUrlRef = useRef(null)
  const [selectedCategories, setSelectedCategories] = useState([])
  const [accessType, setAccessType] = useState('FREE')
  const [price, setPrice] = useState(0)
  const [isCompleted, setIsCompleted] = useState(false)

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const initData = async () => {
      setLoading(true)
      setError('')
      try {
        const catRes = await getActiveCategories()
        setCategories(Array.isArray(catRes?.categories) ? catRes.categories : [])

        if (isEditMode) {
          const storyRes = await getWriterStoryById(storyId)
          const s = storyRes?.story
          if (s) {
            setTitle(s.title || '')
            setDescription(s.description || '')
            setCoverImage(s.coverImage || '')
            setCoverPreview(s.coverImage || '')
            setSelectedCategories((s.categories || []).map((c) => c._id))
            setAccessType(s.accessType || 'FREE')
            setPrice(s.price || 0)
            setIsCompleted(Boolean(s.isCompleted))
          }
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Không thể tải dữ liệu biểu mẫu.')
      } finally {
        setLoading(false)
      }
    }

    initData()
  }, [isEditMode, storyId])

  useEffect(() => () => {
    if (previewObjectUrlRef.current) URL.revokeObjectURL(previewObjectUrlRef.current)
  }, [])

  const clearLocalCoverPreview = () => {
    if (previewObjectUrlRef.current) {
      URL.revokeObjectURL(previewObjectUrlRef.current)
      previewObjectUrlRef.current = null
    }
  }

  const handleCoverFileChange = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase()
    const validExtension = extension === '.jpg' || extension === '.png'
    const validMimeType = !file.type || file.type === 'image/jpeg' || file.type === 'image/png'
    if (!validExtension || !validMimeType) {
      setError('Chỉ chọn ảnh bìa định dạng .jpg hoặc .png.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Dung lượng ảnh bìa không được vượt quá 2MB.')
      return
    }

    setError('')
    clearLocalCoverPreview()
    const localPreview = URL.createObjectURL(file)
    previewObjectUrlRef.current = localPreview
    setCoverPreview(localPreview)
    setCoverUploading(true)
    try {
      const response = await uploadWriterStoryCover(file)
      if (!response?.coverImage) throw new Error('Máy chủ chưa trả về đường dẫn ảnh bìa.')
      clearLocalCoverPreview()
      setCoverImage(response.coverImage)
      setCoverPreview(response.coverImage)
    } catch (uploadError) {
      clearLocalCoverPreview()
      setCoverPreview(coverImage)
      setError(uploadError.response?.data?.message || uploadError.message || 'Tải ảnh bìa lên thất bại.')
    } finally {
      setCoverUploading(false)
    }
  }

  const toggleCategory = (catId) => {
    setSelectedCategories((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    )
  }

  const handleSave = async (submitForReview = false) => {
    setError('')
    if (!title.trim() || !description.trim()) {
      setError('Vui lòng nhập đầy đủ Tên truyện và Mô tả truyện.')
      return
    }

    setSubmitting(true)
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        coverImage: coverImage.trim() || null,
        categoryIds: selectedCategories,
        accessType,
        price: accessType === 'PAID' ? Number(price) || 0 : 0,
        isCompleted,
      }

      if (isEditMode) {
        await updateWriterStory(storyId, payload)
      } else {
        await createWriterStory({ ...payload, submitForReview })
      }
      navigate('/writer/stories')
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Lưu truyện thất bại.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-sm text-slate-400">
        Đang tải biểu mẫu truyện...
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link to="/writer/stories" className="text-xs font-semibold text-[#1976D2] hover:underline">
            ← Quay lại Quản lý truyện
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            {isEditMode ? 'Chỉnh sửa thông tin truyện' : 'Thêm truyện mới'}
          </h1>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-600">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Cover Preview */}
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold text-slate-700">Ảnh bìa truyện</label>
            <div className="h-60 rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center">
              {coverPreview || coverImage ? (
                <img src={coverPreview || coverImage} alt="Xem trước ảnh bìa" className="w-full h-full object-cover" />
              ) : (
                <span className="text-xs text-slate-400 px-4 text-center">
                  Chọn ảnh từ thiết bị hoặc dán liên kết để xem trước
                </span>
              )}
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="story-cover-file"
                className={`flex w-full cursor-pointer items-center justify-center rounded-xl border border-blue-200 bg-blue-50 px-3 py-2.5 text-xs font-semibold text-[#1976D2] transition-colors hover:bg-blue-100 ${coverUploading || submitting ? 'pointer-events-none opacity-60' : ''}`}
              >
                {coverUploading ? 'Đang tải ảnh lên...' : 'Chọn ảnh bìa từ thiết bị'}
              </label>
              <input
                id="story-cover-file"
                type="file"
                accept=".jpg,.png,image/jpeg,image/png"
                disabled={coverUploading || submitting}
                onChange={handleCoverFileChange}
                className="sr-only"
              />
              <p className="text-[11px] text-slate-400">Chỉ nhận .jpg hoặc .png, tối đa 2MB.</p>
            </div>
            <label htmlFor="story-cover-url" className="block text-[11px] font-medium text-slate-500">Hoặc dán liên kết ảnh bìa</label>
            <input
              id="story-cover-url"
              type="url"
              value={coverImage}
              disabled={coverUploading || submitting}
              onChange={(e) => {
                clearLocalCoverPreview()
                setCoverImage(e.target.value)
                setCoverPreview(e.target.value)
              }}
              placeholder="https://example.com/cover.jpg"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#1976D2] text-xs"
            />
          </div>

          {/* Main Info */}
          <div className="md:col-span-2 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tên truyện <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VD: Kiếm Đạo Độc Tôn"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#1976D2] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Mô tả cốt truyện <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={5}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Giới thiệu bối cảnh, nhân vật chính và nội dung hấp dẫn của bộ truyện..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#1976D2] text-sm"
              />
            </div>

            {/* Categories */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Thể loại</label>
              {categories.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => {
                    const active = selectedCategories.includes(cat._id)
                    return (
                      <button
                        key={cat._id}
                        type="button"
                        onClick={() => toggleCategory(cat._id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1976D2] text-white border-[#1976D2]'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-[#1976D2]'
                        }`}
                      >
                        {cat.name}
                      </button>
                    )
                  })}
                </div>
              ) : (
                <p className="text-xs text-slate-400">Chưa có thể loại nào khả dụng.</p>
              )}
            </div>

            {/* Access Type & Completion */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Quyền truy cập</label>
                <select
                  value={accessType}
                  onChange={(e) => setAccessType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 focus:outline-none focus:border-[#1976D2]"
                >
                  <option value="FREE">Miễn phí (FREE)</option>
                  <option value="PAID">Trả phí / VIP (PAID)</option>
                </select>
              </div>

              {accessType === 'PAID' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Giá mở khóa (Xu)</label>
                  <input
                    type="number"
                    min={0}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:bg-white focus:outline-none focus:border-[#1976D2]"
                  />
                </div>
              )}
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={isCompleted}
                onChange={(e) => setIsCompleted(e.target.checked)}
                className="rounded border-slate-300 text-[#1976D2] focus:ring-[#1976D2]"
              />
              <span>Đánh dấu truyện đã hoàn thành (Full)</span>
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
          <Link
            to="/writer/stories"
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Hủy bỏ
          </Link>

          {isEditMode ? (
            <button
              type="button"
              disabled={submitting || coverUploading}
              onClick={() => handleSave(false)}
              className="px-5 py-2.5 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={submitting || coverUploading}
                onClick={() => handleSave(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer"
              >
                Lưu bản nháp
              </button>
              <button
                type="button"
                disabled={submitting || coverUploading}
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

export default StoryForm
