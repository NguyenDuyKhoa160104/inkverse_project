import { apiReader } from '../config/axios.config'

export const getAllApprovedStories = async () => {
  const { data } = await apiReader.get('/all-aprroved-stories')
  return data
}

export const loginReader = async ({ email, password, rememberMe = false }) => {
  const { data } = await apiReader.post('/login', { email, password })
  if (data?.token) {
    localStorage.removeItem('readerToken'); sessionStorage.removeItem('readerToken')
    ;(rememberMe ? localStorage : sessionStorage).setItem('readerToken', data.token)
  }
  if (data?.reader) {
    localStorage.removeItem('readerUser'); sessionStorage.removeItem('readerUser')
    ;(rememberMe ? localStorage : sessionStorage).setItem('readerUser', JSON.stringify(data.reader))
  }
  if (data?.notification) {
    window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: data.notification } }))
  }
  window.dispatchEvent(new Event('auth-change'))
  return data
}

export const requestReaderPasswordOtp = async (email) => (await apiReader.post('/password/forgot/reader', { email })).data
export const resetReaderPassword = async (payload) => (await apiReader.post('/password/reset/reader', payload)).data

export const registerReader = async (payload) => {
  const { data } = await apiReader.post('/register', payload)
  return data
}

export const logoutReader = () => {
  localStorage.removeItem('readerToken')
  localStorage.removeItem('readerUser')
  sessionStorage.removeItem('readerToken'); sessionStorage.removeItem('readerUser')
  window.dispatchEvent(new Event('auth-change'))
}

export const getCurrentReader = () => {
  const storage = localStorage.getItem('readerToken') ? localStorage : sessionStorage
  const token = storage.getItem('readerToken')
  if (!token) return null
  try {
    const raw = storage.getItem('readerUser')
    return raw ? JSON.parse(raw) : { fullName: 'Độc giả' }
  } catch {
    return { fullName: 'Độc giả' }
  }
}

export const updateCurrentReader = (updates) => {
  const reader = getCurrentReader()
  if (!reader) return null

  const updatedReader = { ...reader, ...updates }
  const storage = localStorage.getItem('readerToken') ? localStorage : sessionStorage
  storage.setItem('readerUser', JSON.stringify(updatedReader))
  window.dispatchEvent(new Event('auth-change'))
  return updatedReader
}

export const getReaderProfile = async (readerId) => {
  const { data } = await apiReader.get(readerId ? `/profile/${readerId}` : '/profile')
  return data
}

export const getReaderCategories = async () => {
  const { data } = await apiReader.get('/categories')
  return data
}

export const getReaderStoryDetail = async (storyId) => {
  const { data } = await apiReader.get(`/stories/${storyId}`)
  return data
}

export const getReaderChapterContent = async (storyId, chapterId) => {
  const { data } = await apiReader.get(`/stories/${storyId}/chapters/${chapterId}`)
  return data
}

export const purchaseReaderChapter = async (storyId, chapterId) => {
  const { data } = await apiReader.post(`/stories/${storyId}/chapters/${chapterId}/purchase`)
  return data
}

export const createReaderTopupOrder = async (payload) => {
  const { data } = await apiReader.post('/topups', payload)
  return data
}

export const getReaderTransactions = async (params = {}) => {
  const { data } = await apiReader.get('/transactions', { params })
  return data
}

export const updateReaderProfile = async (payload) => {
  const { data } = await apiReader.patch('/profile', payload)
  return data
}

export const uploadReaderAvatar = async (file) => {
  const formData = new FormData()
  formData.append('avatar', file)
  const { data } = await apiReader.post('/profile/avatar', formData)
  return data
}

export const changeReaderPassword = async (payload) => {
  const { data } = await apiReader.patch('/profile/password', payload)
  return data
}

export const getReaderTopupHistory = async () => {
  const { data } = await apiReader.get('/topups')
  return data
}

export const getReaderTopupOrder = async (orderCode) => {
  const { data } = await apiReader.get(`/topups/${orderCode}`)
  return data
}

export const cancelReaderTopupOrder = async (orderCode) => {
  const { data } = await apiReader.patch(`/topups/${orderCode}/cancel`)
  return data
}

// Comments & Reviews
export const getStoryComments = async (storyId) => {
  const { data } = await apiReader.get(`/stories/${storyId}/comments`)
  return data
}

export const createStoryComment = async (storyId, payload) => {
  const { data } = await apiReader.post(`/stories/${storyId}/comments`, payload)
  return data
}

export const deleteReaderComment = async (commentId) => {
  const { data } = await apiReader.delete(`/comments/${commentId}`)
  return data
}

export const getStoryReviews = async (storyId) => {
  const { data } = await apiReader.get(`/stories/${storyId}/reviews`)
  return data
}

export const getChapterReviews = async (storyId, chapterId) => {
  const { data } = await apiReader.get(`/stories/${storyId}/chapters/${chapterId}/reviews`)
  return data
}

export const createChapterReview = async (storyId, chapterId, payload) => {
  const { data } = await apiReader.post(`/stories/${storyId}/chapters/${chapterId}/reviews`, payload)
  return data
}

export const getReaderLibrary = async () => {
  const reader = getCurrentReader()
  const readerId = reader?._id || reader?.id || reader?.email
  const migrationKey = readerId ? `readerLibrarySynced:${readerId}` : null
  if (migrationKey && !localStorage.getItem(migrationKey)) {
    const legacyStories = getSavedLibrary()
    const results = await Promise.allSettled(
      legacyStories.filter((story) => story?._id).map((story) => apiReader.post(`/library/${story._id}`)),
    )
    if (results.every((result) => result.status === 'fulfilled')) localStorage.setItem(migrationKey, 'true')
  }
  const { data } = await apiReader.get('/library')
  const stories = Array.isArray(data?.stories) ? data.stories : []
  localStorage.setItem(LIBRARY_KEY, JSON.stringify(stories))
  return stories
}

export const saveStoryToLibrary = async (story) => {
  await apiReader.post(`/library/${story._id}`)
  const list = getSavedLibrary().filter((item) => item._id !== story._id)
  localStorage.setItem(LIBRARY_KEY, JSON.stringify([{ ...story, hasNewChapter: false }, ...list]))
  window.dispatchEvent(new Event('library-change'))
}

export const removeStoryFromLibrary = async (storyId) => {
  await apiReader.delete(`/library/${storyId}`)
  localStorage.setItem(LIBRARY_KEY, JSON.stringify(getSavedLibrary().filter((item) => item._id !== storyId)))
  window.dispatchEvent(new Event('library-change'))
}

// Local Library Helpers
const LIBRARY_KEY = 'readerLibraryStories'

export const getSavedLibrary = () => {
  try {
    const raw = localStorage.getItem(LIBRARY_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export const isStorySaved = (storyId) => {
  return getSavedLibrary().some((item) => item._id === storyId)
}

export const toggleSaveStoryToLibrary = (story) => {
  return isStorySaved(story._id)
    ? removeStoryFromLibrary(story._id).then(() => false)
    : saveStoryToLibrary(story).then(() => true)
}
