import { apiWriter } from '../config/axios.config'

export const loginWriter = async ({ email, password, rememberMe = false }) => {
  const { data } = await apiWriter.post('/login', { email, password })
  if (data?.token) {
    localStorage.removeItem('writerToken'); sessionStorage.removeItem('writerToken')
    ;(rememberMe ? localStorage : sessionStorage).setItem('writerToken', data.token)
  }
  if (data?.writer) {
    localStorage.removeItem('writerUser'); sessionStorage.removeItem('writerUser')
    ;(rememberMe ? localStorage : sessionStorage).setItem('writerUser', JSON.stringify(data.writer))
  }
  if (data?.notification) {
    window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: data.notification } }))
  }
  window.dispatchEvent(new Event('auth-change'))
  return data
}

export const requestWriterPasswordOtp = async (email) => (await apiWriter.post('/password/forgot/writer', { email })).data
export const resetWriterPassword = async (payload) => (await apiWriter.post('/password/reset/writer', payload)).data

export const registerWriter = async ({ penName, email, password }) => {
  const { data } = await apiWriter.post('/register', { penName, email, password })
  return data
}

export const logoutWriter = () => {
  localStorage.removeItem('writerToken')
  localStorage.removeItem('writerUser')
  sessionStorage.removeItem('writerToken'); sessionStorage.removeItem('writerUser')
  window.dispatchEvent(new Event('auth-change'))
}

export const getCurrentWriter = () => {
  const token = localStorage.getItem('writerToken') || sessionStorage.getItem('writerToken')
  if (!token) return null
  try {
    const raw = localStorage.getItem('writerUser') || sessionStorage.getItem('writerUser')
    return raw ? JSON.parse(raw) : { penName: 'Tác giả' }
  } catch {
    return { penName: 'Tác giả' }
  }
}

export const updateCurrentWriter = (updates) => {
  const writer = getCurrentWriter()
  if (!writer) return null
  const updatedWriter = { ...writer, ...updates }
  const storage = localStorage.getItem('writerToken') ? localStorage : sessionStorage
  storage.setItem('writerUser', JSON.stringify(updatedWriter))
  window.dispatchEvent(new Event('auth-change'))
  return updatedWriter
}

export const getWriterProfile = async () => (await apiWriter.get('/profile')).data
export const updateWriterProfile = async (payload) => (await apiWriter.patch('/profile', payload)).data
export const uploadWriterAvatar = async (file) => {
  const formData = new FormData()
  formData.append('avatar', file)
  return (await apiWriter.post('/profile/avatar', formData)).data
}
export const changeWriterPassword = async (payload) => (await apiWriter.patch('/profile/password', payload)).data
export const getWriterAnalytics = async (period = 'week') => (await apiWriter.get('/analytics', { params: { period } })).data

export const getActiveCategories = async () => {
  const { data } = await apiWriter.get('/categories')
  return data
}

export const getWriterStories = async (params = {}) => {
  const { data } = await apiWriter.get('/stories', { params })
  return data
}

export const getWriterStoryById = async (storyId) => {
  const { data } = await apiWriter.get(`/stories/${storyId}`)
  return data
}

export const createWriterStory = async (payload) => {
  const { data } = await apiWriter.post('/stories', payload)
  return data
}

export const uploadWriterStoryCover = async (file) => {
  const formData = new FormData()
  formData.append('coverImage', file)
  const { data } = await apiWriter.post('/stories/cover', formData)
  return data
}

export const updateWriterStory = async (storyId, payload) => {
  const { data } = await apiWriter.put(`/stories/${storyId}`, payload)
  return data
}

export const updateWriterStoryStatus = async (storyId, status) => {
  const { data } = await apiWriter.patch(`/stories/${storyId}/status`, { status })
  return data
}

export const deleteWriterStory = async (storyId) => {
  const { data } = await apiWriter.delete(`/stories/${storyId}`)
  return data
}

export const getWriterChapters = async (storyId, params = {}) => {
  const { data } = await apiWriter.get(`/stories/${storyId}/chapters`, { params })
  return data
}

export const getWriterChapterById = async (storyId, chapterId) => {
  const { data } = await apiWriter.get(`/stories/${storyId}/chapters/${chapterId}`)
  return data
}

export const createWriterChapter = async (storyId, payload) => {
  const { data } = await apiWriter.post(`/stories/${storyId}/chapters`, payload)
  return data
}

export const updateWriterChapter = async (storyId, chapterId, payload) => {
  const { data } = await apiWriter.put(`/stories/${storyId}/chapters/${chapterId}`, payload)
  return data
}

export const updateWriterChapterStatus = async (storyId, chapterId, status) => {
  const { data } = await apiWriter.patch(`/stories/${storyId}/chapters/${chapterId}/status`, { status })
  return data
}

export const deleteWriterChapter = async (storyId, chapterId) => {
  const { data } = await apiWriter.delete(`/stories/${storyId}/chapters/${chapterId}`)
  return data
}

// Comments & Reviews Management
export const getWriterComments = async (params = {}) => {
  const { data } = await apiWriter.get('/comments', { params })
  return data
}

export const replyWriterComment = async (commentId, writerReply) => {
  const { data } = await apiWriter.patch(`/comments/${commentId}/reply`, { writerReply })
  return data
}

export const toggleWriterCommentVisibility = async (commentId, isHidden) => {
  const { data } = await apiWriter.patch(`/comments/${commentId}/visibility`, { isHidden })
  return data
}

export const getWriterReviews = async (params = {}) => {
  const { data } = await apiWriter.get('/reviews', { params })
  return data
}

export const replyWriterReview = async (reviewId, writerReply) => {
  const { data } = await apiWriter.patch(`/reviews/${reviewId}/reply`, { writerReply })
  return data
}

export const toggleWriterReviewVisibility = async (reviewId, isHidden) => {
  const { data } = await apiWriter.patch(`/reviews/${reviewId}/visibility`, { isHidden })
  return data
}
