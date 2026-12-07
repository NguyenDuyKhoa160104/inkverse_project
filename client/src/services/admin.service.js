import { apiAdmin } from '../config/axios.config'

export const loginAdmin = async ({ username, password }) => {
  const { data } = await apiAdmin.post('/login', { username, password })
  if (data?.token) {
    localStorage.setItem('adminToken', data.token)
  }
  if (data?.admin) {
    localStorage.setItem('adminUser', JSON.stringify(data.admin))
  }
  window.dispatchEvent(new Event('auth-change'))
  return data
}

export const logoutAdmin = () => {
  localStorage.removeItem('adminToken')
  localStorage.removeItem('adminUser')
  window.dispatchEvent(new Event('auth-change'))
}

export const getCurrentAdmin = () => {
  const token = localStorage.getItem('adminToken')
  if (!token) return null
  try {
    const raw = localStorage.getItem('adminUser')
    return raw ? JSON.parse(raw) : { username: 'Admin' }
  } catch {
    return { username: 'Admin' }
  }
}

export const getAllStoriesAdmin = async (params = {}) => {
  const { data } = await apiAdmin.get('/stories', { params })
  return data
}

export const reviewAdminStory = async (storyId, payload) => {
  const { data } = await apiAdmin.patch(`/stories/${storyId}/review`, payload)
  return data
}

export const lockAdminStory = async (storyId, locked) => {
  const { data } = await apiAdmin.patch(`/stories/${storyId}/lock`, { locked })
  return data
}

export const getAdminChapters = async (params = {}) => {
  const { data } = await apiAdmin.get('/chapters', { params })
  return data
}

export const getAdminChapterDetail = async (storyId, chapterId) => {
  const { data } = await apiAdmin.get(`/stories/${storyId}/chapters/${chapterId}`)
  return data
}

export const reviewAdminChapter = async (storyId, chapterId, payload) => {
  const { data } = await apiAdmin.patch(`/stories/${storyId}/chapters/${chapterId}/review`, payload)
  return data
}

export const lockAdminChapter = async (storyId, chapterId, locked) => {
  const { data } = await apiAdmin.patch(`/stories/${storyId}/chapters/${chapterId}/lock`, { locked })
  return data
}

// Categories Management
export const getAdminCategories = async (params = {}) => {
  const { data } = await apiAdmin.get('/categories', { params })
  return data
}

export const createAdminCategory = async (payload) => {
  const { data } = await apiAdmin.post('/categories', payload)
  return data
}

export const updateAdminCategory = async (categoryId, payload) => {
  const { data } = await apiAdmin.put(`/categories/${categoryId}`, payload)
  return data
}

export const toggleAdminCategoryStatus = async (categoryId, isActive) => {
  const { data } = await apiAdmin.patch(`/categories/${categoryId}/status`, { isActive })
  return data
}

export const deleteAdminCategory = async (categoryId) => {
  const { data } = await apiAdmin.delete(`/categories/${categoryId}`)
  return data
}

// Writers Management
export const getAdminWriters = async (params = {}) => {
  const { data } = await apiAdmin.get('/writers', { params })
  return data
}

export const updateAdminWriterStatus = async (writerId, isActive) => {
  const { data } = await apiAdmin.patch(`/writers/${writerId}/status`, { isActive })
  return data
}

// Readers Management
export const getAdminReaders = async (params = {}) => {
  const { data } = await apiAdmin.get('/readers', { params })
  return data
}

export const updateAdminReaderStatus = async (readerId, payload) => {
  const { data } = await apiAdmin.patch(`/readers/${readerId}/status`, payload)
  return data
}
