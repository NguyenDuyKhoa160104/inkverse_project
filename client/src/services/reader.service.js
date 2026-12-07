import { apiReader } from '../config/axios.config'

export const getAllApprovedStories = async () => {
  const { data } = await apiReader.get('/all-aprroved-stories')
  return data
}

export const loginReader = async ({ email, password }) => {
  const { data } = await apiReader.post('/login', { email, password })
  if (data?.token) {
    localStorage.setItem('readerToken', data.token)
  }
  if (data?.reader) {
    localStorage.setItem('readerUser', JSON.stringify(data.reader))
  }
  window.dispatchEvent(new Event('auth-change'))
  return data
}

export const registerReader = async (payload) => {
  const { data } = await apiReader.post('/register', payload)
  return data
}

export const logoutReader = () => {
  localStorage.removeItem('readerToken')
  localStorage.removeItem('readerUser')
  window.dispatchEvent(new Event('auth-change'))
}

export const getCurrentReader = () => {
  const token = localStorage.getItem('readerToken')
  if (!token) return null
  try {
    const raw = localStorage.getItem('readerUser')
    return raw ? JSON.parse(raw) : { fullName: 'Độc giả' }
  } catch {
    return { fullName: 'Độc giả' }
  }
}

export const updateCurrentReader = (updates) => {
  const reader = getCurrentReader()
  if (!reader) return null

  const updatedReader = { ...reader, ...updates }
  localStorage.setItem('readerUser', JSON.stringify(updatedReader))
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

export const createReaderTopupOrder = async (packageId) => {
  const { data } = await apiReader.post('/topups', { packageId })
  return data
}

export const getReaderTopupOrder = async (orderCode) => {
  const { data } = await apiReader.get(`/topups/${orderCode}`)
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
  const list = getSavedLibrary()
  const exists = list.some((item) => item._id === story._id)
  const updated = exists ? list.filter((item) => item._id !== story._id) : [story, ...list]
  localStorage.setItem(LIBRARY_KEY, JSON.stringify(updated))
  window.dispatchEvent(new Event('library-change'))
  return !exists
}
