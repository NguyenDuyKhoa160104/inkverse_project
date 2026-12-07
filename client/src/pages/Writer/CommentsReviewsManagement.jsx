import { useCallback, useEffect, useState } from 'react'
import {
  FiCornerDownRight,
  FiEye,
  FiEyeOff,
  FiMessageSquare,
  FiSearch,
  FiSend,
  FiStar,
} from 'react-icons/fi'
import {
  getWriterComments,
  getWriterReviews,
  replyWriterComment,
  replyWriterReview,
  toggleWriterCommentVisibility,
  toggleWriterReviewVisibility,
} from '../../services/writer.service'

const CommentsReviewsManagement = () => {
  const [activeTab, setActiveTab] = useState('comments') // 'comments' | 'reviews'
  const [stories, setStories] = useState([])
  const [selectedStory, setSelectedStory] = useState('')
  const [searchInput, setSearchInput] = useState('')

  const [comments, setComments] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Reply state
  const [replyingId, setReplyingId] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (selectedStory) params.storyId = selectedStory
      if (searchInput.trim() && activeTab === 'comments') params.search = searchInput.trim()

      if (activeTab === 'comments') {
        const res = await getWriterComments(params)
        setStories(Array.isArray(res?.stories) ? res.stories : [])
        setComments(Array.isArray(res?.comments) ? res.comments : [])
      } else {
        const res = await getWriterReviews(params)
        setStories(Array.isArray(res?.stories) ? res.stories : [])
        setReviews(Array.isArray(res?.reviews) ? res.reviews : [])
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Không thể tải dữ liệu.')
    } finally {
      setLoading(false)
    }
  }, [activeTab, selectedStory, searchInput])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleSendReply = async (id) => {
    if (!replyText.trim()) return
    setSubmitting(true)
    try {
      if (activeTab === 'comments') {
        await replyWriterComment(id, replyText.trim())
      } else {
        await replyWriterReview(id, replyText.trim())
      }
      setReplyingId(null)
      setReplyText('')
      await fetchData()
    } catch (err) {
      alert(err.response?.data?.message || 'Gửi phản hồi thất bại.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleVisibility = async (item) => {
    try {
      if (activeTab === 'comments') {
        await toggleWriterCommentVisibility(item._id, !item.isHidden)
      } else {
        await toggleWriterReviewVisibility(item._id, !item.isHidden)
      }
      await fetchData()
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể thay đổi trạng thái hiển thị.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Quản lý Bình luận &amp; Đánh giá
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Phản hồi độc giả và kiểm soát bình luận, đánh giá trên các tác phẩm của bạn
          </p>
        </div>

        <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200/80 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab('comments')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'comments' ? 'bg-[#1976D2] text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FiMessageSquare className="w-3.5 h-3.5" />
            <span>Bình luận</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'reviews' ? 'bg-[#7C4DFF] text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FiStar className="w-3.5 h-3.5" />
            <span>Đánh giá sao</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <select
          value={selectedStory}
          onChange={(e) => setSelectedStory(e.target.value)}
          className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-slate-700 focus:outline-none focus:border-[#1976D2]"
        >
          <option value="">Tất cả tác phẩm</option>
          {stories.map((s) => (
            <option key={s._id} value={s._id}>
              {s.title}
            </option>
          ))}
        </select>

        {activeTab === 'comments' && (
          <div className="relative w-full sm:w-64">
            <FiSearch className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm nội dung bình luận..."
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 focus:bg-white focus:outline-none focus:border-[#1976D2]"
            />
          </div>
        )}
      </div>

      {/* List */}
      <div className="space-y-3">
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-sm text-slate-400">
            Đang tải dữ liệu...
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center text-sm font-semibold text-rose-600">
            {error}
          </div>
        ) : (activeTab === 'comments' ? comments : reviews).length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-sm text-slate-400">
            Chưa có {activeTab === 'comments' ? 'bình luận' : 'đánh giá'} nào.
          </div>
        ) : (
          (activeTab === 'comments' ? comments : reviews).map((item) => (
            <div
              key={item._id}
              className={`bg-white rounded-2xl border p-5 shadow-xs space-y-3 ${
                item.isHidden ? 'border-slate-200 opacity-65' : 'border-slate-200/80'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-100 text-[#1976D2] flex items-center justify-center font-bold text-xs shrink-0">
                    {(item.readerId?.fullName || 'Đ').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {item.readerId?.fullName || 'Độc giả'}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#1976D2] text-[11px] font-semibold">
                        {item.storyId?.title || 'Truyện'}
                      </span>
                      {item.chapterId && (
                        <span className="text-[11px] text-slate-400">
                          • Chương {item.chapterId.chapterNumber}
                        </span>
                      )}
                      {item.isHidden && (
                        <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-600 text-[10px] font-semibold">
                          Đang ẩn
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {new Date(item.createdAt).toLocaleString('vi-VN')}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setReplyingId(replyingId === item._id ? null : item._id)
                      setReplyText(item.writerReply || '')
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#1976D2] text-xs font-semibold cursor-pointer"
                  >
                    <FiCornerDownRight className="w-3.5 h-3.5" />
                    <span>{item.writerReply ? 'Sửa trả lời' : 'Trả lời'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleVisibility(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    {item.isHidden ? (
                      <>
                        <FiEye className="w-3.5 h-3.5" />
                        <span>Hiện</span>
                      </>
                    ) : (
                      <>
                        <FiEyeOff className="w-3.5 h-3.5" />
                        <span>Ẩn</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {activeTab === 'reviews' && (
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <FiStar
                      key={i}
                      className={`w-4 h-4 ${i < item.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                    />
                  ))}
                  <span className="ml-1.5 text-xs font-bold text-slate-700">{item.rating}/5</span>
                </div>
              )}

              <p className="text-sm text-slate-700 leading-relaxed">
                {activeTab === 'comments' ? item.content : item.comment || '(Chỉ đánh giá sao)'}
              </p>

              {item.writerReply && replyingId !== item._id && (
                <div className="bg-slate-50 border-l-2 border-[#7C4DFF] rounded-r-xl px-4 py-2.5 text-xs text-slate-700">
                  <span className="font-bold text-[#7C4DFF]">Phản hồi của bạn: </span>
                  {item.writerReply}
                </div>
              )}

              {replyingId === item._id && (
                <div className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Nhập câu trả lời tới độc giả..."
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#1976D2] text-xs"
                  />
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSendReply(item._id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    <FiSend className="w-3.5 h-3.5" />
                    <span>Gửi</span>
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default CommentsReviewsManagement
