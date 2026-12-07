import { apiWriter } from '../config/axios.config'

export const loginWriter = async ({ email, password }) => {
  const { data } = await apiWriter.post('/login', { email, password })
  if (data?.token) {
    localStorage.setItem('writerToken', data.token)
  }
  if (data?.writer) {
    localStorage.setItem('writerUser', JSON.stringify(data.writer))
  }
  window.dispatchEvent(new Event('auth-change'))
  return data
}

export const registerWriter = async ({ penName, email, password }) => {
  const { data } = await apiWriter.post('/register', { penName, email, password })
  return data
}

export const logoutWriter = () => {
  localStorage.removeItem('writerToken')
  localStorage.removeItem('writerUser')
  window.dispatchEvent(new Event('auth-change'))
}

export const getCurrentWriter = () => {
  const token = localStorage.getItem('writerToken')
  if (!token) return null
  try {
    const raw = localStorage.getItem('writerUser')
    return raw ? JSON.parse(raw) : { penName: 'Tác giả' }
  } catch {
    return { penName: 'Tác giả' }
  }
}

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
