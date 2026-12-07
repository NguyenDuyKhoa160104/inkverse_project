import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  FiBookOpen,
  FiBookmark,
  FiCheck,
  FiEye,
  FiFeather,
  FiSearch,
  FiStar,
  FiX,
  FiZap,
} from 'react-icons/fi'
import {
  getAllApprovedStories,
  getReaderCategories,
  getReaderLibrary,
  getCurrentReader,
  getSavedLibrary,
  loginReader,
  toggleSaveStoryToLibrary,
} from '../../services/reader.service'

const CHAPTER_RANGES = [
  { id: 'all', label: 'Tất cả chương' },
  { id: 'lt100', label: 'Dưới 100' },
  { id: '100-500', label: '100 - 500' },
  { id: '500-1000', label: '500 - 1000' },
  { id: 'gt1000', label: '> 1000 chương' },
]

const ITEMS_PER_PAGE = 8

const formatViews = (count = 0) => {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`
  return String(count)
}

const ReaderHome = () => {
  const [stories, setStories] = useState([])
  const navigate = useNavigate()
  const [apiCategories, setApiCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [needsAuth, setNeedsAuth] = useState(false)

  // Quick login state khi backend trả 401 từ ReaderAuthorize
  const [loginEmail, setLoginEmail] = useState('nguyenvanan@inkverse.com')
  const [loginPassword, setLoginPassword] = useState('password123')
  const [loginLoading, setLoginLoading] = useState(false)

  // Filter & Search states
  const [searchParams] = useSearchParams()
  const initialQuery = searchParams.get('q') || ''
  const [searchInput, setSearchInput] = useState(initialQuery)
  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [savedIds, setSavedIds] = useState(() => new Set(getSavedLibrary().map((s) => s._id)))
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all') // 'all' | 'ongoing' | 'completed'
  const [chapterRange, setChapterRange] = useState('all')
  const [accessFilter, setAccessFilter] = useState('all') // 'all' | 'FREE' | 'PAID'
  const [currentPage, setCurrentPage] = useState(1)
  const [jumpPage, setJumpPage] = useState('1')

  const fetchApprovedStories = async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const data = await getAllApprovedStories()
      setNeedsAuth(false)
      setStories(Array.isArray(data?.stories) ? data.stories : [])
    } catch (err) {
      const status = err.response?.status
      const message = err.response?.data?.message || err.message
      if (status === 401) {
        setNeedsAuth(true)
        setStories([])
        setErrorMsg(message || 'Vui lòng đăng nhập tài khoản Reader để xem danh sách truyện.')
      } else {
        setErrorMsg(message || 'Đã xảy ra lỗi khi kết nối tới máy chủ.')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const q = searchParams.get('q') || ''
    setSearchInput(q)
    setSearchQuery(q)
    setCurrentPage(1)
  }, [searchParams])

  useEffect(() => {
    getReaderCategories()
      .then((res) => setApiCategories(Array.isArray(res?.categories) ? res.categories : []))
      .catch(() => {})
    fetchApprovedStories()
  }, [])

  useEffect(() => {
    const syncSavedStories = () => setSavedIds(new Set(getSavedLibrary().map((story) => story._id)))
    const loadSavedStories = () => {
      if (getCurrentReader()) {
        getReaderLibrary().then((library) => setSavedIds(new Set(library.map((story) => story._id)))).catch(() => {})
      }
    }
    loadSavedStories()
    window.addEventListener('library-change', syncSavedStories)
    return () => window.removeEventListener('library-change', syncSavedStories)
  }, [])

  const handleToggleSave = async (story) => {
    const wasSaved = savedIds.has(story._id)
    if (wasSaved && !window.confirm(`Bạn có chắc muốn gỡ “${story.title}” khỏi Tủ sách yêu thích?`)) return
    if (!getCurrentReader()) {
      navigate('/login')
      return
    }
    try {
      await toggleSaveStoryToLibrary(story)
      setSavedIds(new Set(getSavedLibrary().map((item) => item._id)))
    } catch (requestError) {
      alert(requestError.response?.data?.message || 'Vui lòng đăng nhập để sử dụng Tủ sách yêu thích.')
    }
  }

  const handleQuickLogin = async (e) => {
    e.preventDefault()
    setLoginLoading(true)
    setErrorMsg('')
    try {
      await loginReader({ email: loginEmail, password: loginPassword })
      await fetchApprovedStories()
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Đăng nhập thất bại.')
    } finally {
      setLoginLoading(false)
    }
  }

  // Merge categories from API & fetched stories
  const allCategories = useMemo(() => {
    const map = new Map()
    apiCategories.forEach((cat) => {
      if (cat?._id) map.set(cat._id, cat)
    })
    stories.forEach((story) => {
      story.categories?.forEach((cat) => {
        if (cat?._id && !map.has(cat._id)) {
          map.set(cat._id, cat)
        }
      })
    })
    return Array.from(map.values())
  }, [apiCategories, stories])

  const relatedAuthors = useMemo(() => {
    const map = new Map()
    stories.forEach((story) => {
      const name = story.writer?.penName
      if (!name) return
      const existing = map.get(name) || { penName: name, count: 0, views: 0 }
      existing.count += 1
      existing.views += story.viewCount || 0
      map.set(name, existing)
    })
    return Array.from(map.values()).slice(0, 2)
  }, [stories])

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return stories.filter((story) => {
      if (q) {
        const matchTitle = story.title?.toLowerCase().includes(q)
        const matchAuthor = story.writer?.penName?.toLowerCase().includes(q)
        const matchDesc = story.description?.toLowerCase().includes(q)
        const matchCat = story.categories?.some((c) => c.name?.toLowerCase().includes(q))
        if (!matchTitle && !matchAuthor && !matchDesc && !matchCat) return false
      }

      if (selectedCategory !== 'all') {
        const hasCat = story.categories?.some((c) => c._id === selectedCategory || c.name === selectedCategory)
        if (!hasCat) return false
      }

      if (selectedStatus === 'ongoing' && story.isCompleted) return false
      if (selectedStatus === 'completed' && !story.isCompleted) return false

      const ch = story.chapterCount || 0
      if (chapterRange === 'lt100' && ch >= 100) return false
      if (chapterRange === '100-500' && (ch < 100 || ch > 500)) return false
      if (chapterRange === '500-1000' && (ch < 500 || ch > 1000)) return false
      if (chapterRange === 'gt1000' && ch <= 1000) return false

      const access = story.accessType || 'FREE'
      if (accessFilter !== 'all' && access !== accessFilter) return false

      return true
    })
  }, [stories, searchQuery, selectedCategory, selectedStatus, chapterRange, accessFilter])

  const totalPages = Math.max(1, Math.ceil(filteredStories.length / ITEMS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)
  const paginatedStories = filteredStories.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  )

  const topMatchStory = filteredStories[0] || stories[0] || null

  const clearAllFilters = () => {
    setSearchInput('')
    setSearchQuery('')
    setSelectedCategory('all')
    setSelectedStatus('all')
    setChapterRange('all')
    setAccessFilter('all')
    setCurrentPage(1)
    setJumpPage('1')
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    setSearchQuery(searchInput)
    setCurrentPage(1)
  }

  const activeFilterTags = []
  if (selectedCategory !== 'all') {
    const cat = allCategories.find((c) => c._id === selectedCategory)
    activeFilterTags.push({
      key: 'cat',
      label: `Thể loại: ${cat?.name || selectedCategory}`,
      onRemove: () => setSelectedCategory('all'),
    })
  }
  if (selectedStatus !== 'all') {
    activeFilterTags.push({
      key: 'status',
      label: `Trạng thái: ${selectedStatus === 'completed' ? 'Hoàn thành' : 'Đang ra'}`,
      onRemove: () => setSelectedStatus('all'),
    })
  }
  if (searchQuery.trim()) {
    activeFilterTags.push({
      key: 'query',
      label: `Từ khóa: "${searchQuery.trim()}"`,
      onRemove: () => {
        setSearchInput('')
        setSearchQuery('')
      },
    })
  }

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-[#7C4DFF] mb-1.5">
          <span>◎</span>
          <span>HỆ THỐNG PHÂN TÍCH &amp; TRUY XUẤT NGỮ NGHĨA</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Tìm kiếm &amp; Khám phá tác phẩm
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Hơn {stories.length > 0 ? `${stories.length} tác phẩm đã duyệt` : '50,000+ bộ truyện phong phú'}, phân tích thể loại và gợi ý ngữ nghĩa thông minh bởi{' '}
          <span className="text-[#1976D2] font-semibold">InkVerse AI Sentinel</span>.
        </p>
      </div>

      {/* Quick Auth Banner when 401 */}
      {needsAuth && (
        <div className="bg-white rounded-2xl border border-amber-200 p-5 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Yêu cầu đăng nhập Reader (ReaderAuthorize)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {errorMsg} Bạn có thể đăng nhập nhanh bằng tài khoản mẫu từ Seeder để tải danh sách truyện từ Backend.
              </p>
            </div>
            <form onSubmit={handleQuickLogin} className="flex flex-wrap items-center gap-2">
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="Email Reader"
                required
                className="text-xs border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#1976D2]"
              />
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Mật khẩu"
                required
                className="text-xs border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#1976D2]"
              />
              <button
                type="submit"
                disabled={loginLoading}
                className="px-4 py-2 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {loginLoading ? 'Đang đăng nhập...' : 'Đăng nhập & Tải truyện'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Search Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-5">
        <form onSubmit={handleSearchSubmit} className="space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <svg
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Nhập tên truyện, tác giả hoặc mô tả cốt truyện..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-9 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#1976D2] transition-colors"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('')
                    setSearchQuery('')
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#7C4DFF] hover:bg-violet-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <FiZap className="w-3.5 h-3.5" />
                <span>Tìm Với AI</span>
              </button>

              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <FiSearch className="w-3.5 h-3.5" />
                <span>Truy Tìm</span>
              </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] bg-blue-50/70 border border-blue-100 rounded-xl px-3.5 py-2">
            <span className="text-slate-600">
              <strong className="text-[#1976D2]">AI Search Helper:</strong> Tìm kiếm thông minh theo ngữ cảnh cốt truyện, tính cách nhân vật &amp; bối cảnh tu tiên.
            </span>
            <span className="font-semibold text-[#7C4DFF]">Model: Neural-Verse v4.2</span>
          </div>
        </form>

        {/* Suggestions Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 pt-2 border-t border-slate-100">
          {/* Keywords */}
          <div className="md:col-span-4 space-y-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Từ khóa gợi ý
            </h3>
            <ul className="space-y-1.5 text-xs">
              {(stories.slice(0, 3).map((s) => s.title).length > 0
                ? stories.slice(0, 3).map((s) => s.title)
                : ['Kiếm đạo độc tôn', 'Tu tiên hệ thống', 'Đô thị trọng sinh']
              ).map((kw) => (
                <li key={kw}>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput(kw)
                      setSearchQuery(kw)
                      setCurrentPage(1)
                    }}
                    className="w-full flex items-center justify-between text-left text-slate-700 hover:text-[#1976D2] py-0.5 transition-colors cursor-pointer"
                  >
                    <span className="truncate font-medium">{kw}</span>
                    <span className="text-slate-400 text-[11px]">↗</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Related Authors */}
          <div className="md:col-span-4 space-y-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Tác giả liên quan
            </h3>
            <div className="space-y-2">
              {relatedAuthors.length > 0 ? (
                relatedAuthors.map((author, index) => (
                  <button
                    key={author.penName}
                    type="button"
                    onClick={() => {
                      setSearchInput(author.penName)
                      setSearchQuery(author.penName)
                      setCurrentPage(1)
                    }}
                    className="w-full flex items-center gap-2.5 text-left hover:bg-slate-50 p-1 rounded-xl transition-colors cursor-pointer"
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        index === 0 ? 'bg-blue-100 text-[#1976D2]' : 'bg-violet-100 text-[#7C4DFF]'
                      }`}
                    >
                      {author.penName.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-800 truncate">{author.penName}</div>
                      <div className="text-[11px] text-slate-400">
                        {author.count} tác phẩm • {formatViews(author.views)} lượt đọc
                      </div>
                    </div>
                  </button>
                ))
              ) : (
                <p className="text-xs text-slate-400">Chưa có dữ liệu tác giả.</p>
              )}
            </div>
          </div>

          {/* Top AI Pick */}
          <div className="md:col-span-4">
            <div className="bg-gradient-to-br from-blue-50 to-violet-50 border border-blue-200/60 rounded-xl p-3.5 h-full flex flex-col justify-between">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#1976D2] mb-2">
                ✦ Gợi ý AI chuẩn xác nhất
              </div>
              {topMatchStory ? (
                <div className="flex items-center gap-3">
                  {topMatchStory.coverImage ? (
                    <img
                      src={topMatchStory.coverImage}
                      alt={topMatchStory.title}
                      className="w-11 h-14 object-cover rounded-lg shadow-xs shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-14 rounded-lg bg-gradient-to-br from-[#1976D2] to-[#7C4DFF] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">{topMatchStory.title}</div>
                    <div className="text-[11px] text-slate-500 truncate">
                      Tác giả: {topMatchStory.writer?.penName || 'Đang cập nhật'}
                    </div>
                    <div className="text-[11px] font-semibold text-[#7C4DFF] mt-1">
                      99.1% AI khớp cốt truyện
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-400">Đang chờ dữ liệu truyện...</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Filters Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Chapter Range Pills */}
            <div className="flex flex-wrap items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200/60">
              {CHAPTER_RANGES.map((range) => (
                <button
                  key={range.id}
                  type="button"
                  onClick={() => {
                    setChapterRange(range.id)
                    setCurrentPage(1)
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    chapterRange === range.id
                      ? 'bg-white text-[#1976D2] font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>

            {/* Category Select */}
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value)
                setCurrentPage(1)
              }}
              className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-slate-700 focus:outline-none focus:border-[#1976D2] cursor-pointer"
            >
              <option value="all">Tất cả thể loại</option>
              {allCategories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>

            {/* Status Select */}
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value)
                setCurrentPage(1)
              }}
              className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-slate-700 focus:outline-none focus:border-[#1976D2] cursor-pointer"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="ongoing">Đang ra</option>
              <option value="completed">Hoàn thành</option>
            </select>

            {/* Access Filter */}
            <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200/60">
              {[
                { id: 'all', label: 'Tất cả' },
                { id: 'FREE', label: 'Miễn phí' },
                { id: 'PAID', label: 'VIP trả phí' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setAccessFilter(item.id)
                    setCurrentPage(1)
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    accessFilter === item.id
                      ? 'bg-white text-[#7C4DFF] font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#2E7D32] text-xs font-semibold">
            <FiCheck className="w-3.5 h-3.5" />
            <span>Đã kiểm duyệt Sentinel AI</span>
          </span>
        </div>

        {/* Category Pills Row */}
        {allCategories.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
            <span className="text-[11px] font-semibold text-slate-400 uppercase mr-1">Thể loại:</span>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all')
                setCurrentPage(1)
              }}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#1976D2] text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Tất cả
            </button>
            {allCategories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat._id)
                  setCurrentPage(1)
                }}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  selectedCategory === cat._id
                    ? 'bg-[#1976D2] text-white font-semibold'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Active Filter Chips + Total Count */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Đang áp dụng:</span>
            {activeFilterTags.length > 0 ? (
              <>
                {activeFilterTags.map((tag) => (
                  <button
                    key={tag.key}
                    type="button"
                    onClick={tag.onRemove}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-[#1976D2] font-medium hover:bg-blue-100 transition-colors cursor-pointer"
                  >
                    <span>{tag.label}</span>
                    <span>✕</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-rose-500 hover:underline font-medium ml-1 cursor-pointer"
                >
                  Xóa tất cả bộ lọc
                </button>
              </>
            ) : (
              <span className="text-slate-400">Không có bộ lọc bổ sung</span>
            )}
          </div>

          <div className="text-slate-500 font-medium">
            Tìm thấy <strong className="text-[#1976D2]">{filteredStories.length}</strong> tác phẩm phù hợp
          </div>
        </div>
      </div>

      {/* Stories Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden animate-pulse">
              <div className="h-52 bg-slate-200" />
              <div className="p-4 space-y-3">
                <div className="h-3 bg-slate-200 rounded w-1/2" />
                <div className="h-4 bg-slate-200 rounded w-3/4" />
                <div className="h-3 bg-slate-100 rounded w-full" />
                <div className="h-8 bg-slate-200 rounded-xl w-full mt-2" />
              </div>
            </div>
          ))}
        </div>
      ) : errorMsg && !needsAuth ? (
        <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-rose-600">{errorMsg}</p>
          <button
            type="button"
            onClick={fetchApprovedStories}
            className="px-4 py-2 rounded-xl bg-[#1976D2] text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
          >
            Thử lại
          </button>
        </div>
      ) : paginatedStories.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-2">
          <p className="text-base font-semibold text-slate-700">Không tìm thấy tác phẩm nào phù hợp</p>
          <p className="text-xs text-slate-400">
            Hãy thử thay đổi từ khóa tìm kiếm hoặc xóa bộ lọc đang áp dụng.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {paginatedStories.map((story) => {
            const firstCategory = story.categories?.[0]?.name || 'Đang phân loại'
            const isVip = story.accessType === 'PAID'
            return (
              <article
                key={story._id}
                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col"
              >
                {/* Cover */}
                <div className="relative h-52 bg-slate-900 overflow-hidden">
                  {story.coverImage ? (
                    <img
                      src={story.coverImage}
                      alt={story.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#1976D2] via-indigo-700 to-[#7C4DFF] flex items-center justify-center p-4 text-center">
                      <span className="text-white/90 font-bold text-base line-clamp-2">{story.title}</span>
                    </div>
                  )}

                  {/* Top-left badges */}
                  <div className="absolute top-2.5 left-2.5 flex flex-col items-start gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold text-white shadow-xs ${
                        story.isCompleted ? 'bg-[#1976D2]' : 'bg-[#2E7D32]'
                      }`}
                    >
                      {story.isCompleted ? 'Hoàn thành' : 'Đang ra'}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold text-white shadow-xs ${
                        isVip ? 'bg-[#7C4DFF]' : 'bg-emerald-600'
                      }`}
                    >
                      {isVip ? '👑 VIP' : 'Miễn phí'}
                    </span>
                  </div>

                  {/* Top-right AI Match Badge */}
                  <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur text-[#7C4DFF] text-[10px] font-bold shadow-xs">
                    ✦ 98.4% Khớp
                  </span>
                </div>

                {/* Content */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] mb-1">
                      <span className="inline-flex items-center gap-1 text-slate-500 truncate">
                        <FiFeather className="w-3 h-3 shrink-0" />
                        <span>{story.writer?.penName || 'Tác giả ẩn danh'}</span>
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#1976D2] font-semibold shrink-0">
                        {firstCategory}
                      </span>
                    </div>

                    <Link to={`/stories/${story._id}`} className="block">
                      <h3 className="font-bold text-slate-900 hover:text-[#1976D2] text-sm line-clamp-1 transition-colors" title={story.title}>
                        {story.title}
                      </h3>
                    </Link>

                    <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                      {story.description}
                    </p>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-500">
                        <FiStar className="w-3 h-3 fill-amber-400" />
                        <span>4.9</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <FiEye className="w-3 h-3" />
                        <span>{formatViews(story.viewCount)}</span>
                      </span>
                      <span>
                        Ch. {story.chapterCount || 0} {story.isCompleted ? '(Full)' : '(Cập nhật)'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleSave(story)}
                        className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                          savedIds.has(story._id)
                            ? 'bg-violet-50 border-violet-200 text-[#7C4DFF]'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <FiBookmark className={`w-3.5 h-3.5 ${savedIds.has(story._id) ? 'fill-[#7C4DFF]' : ''}`} />
                        <span>{savedIds.has(story._id) ? 'Đã lưu' : 'Tủ sách'}</span>
                      </button>
                      <Link
                        to={`/stories/${story._id}`}
                        className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#1976D2] hover:bg-blue-700 text-white text-xs font-semibold transition-colors text-center"
                      >
                        <FiBookOpen className="w-3.5 h-3.5" />
                        <span>Đọc ngay</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Pagination */}
      {!loading && filteredStories.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 px-4 py-3 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              ‹ Trước
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  safePage === page
                    ? 'bg-[#1976D2] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              Sau ›
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              const num = Number(jumpPage)
              if (num >= 1 && num <= totalPages) setCurrentPage(num)
            }}
            className="flex items-center gap-2 text-xs text-slate-500"
          >
            <span>Chuyển đến trang:</span>
            <input
              type="number"
              min={1}
              max={totalPages}
              value={jumpPage}
              onChange={(e) => setJumpPage(e.target.value)}
              className="w-12 text-center border border-slate-200 rounded-lg py-1 text-xs text-slate-700 focus:outline-none focus:border-[#1976D2]"
            />
            <span>/ {totalPages} trang</span>
          </form>
        </div>
      )}
    </div>
  )
}

export default ReaderHome
