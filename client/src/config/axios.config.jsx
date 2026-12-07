import axios from 'axios'

const createApiInstance = (baseURL, tokenKey) => {
  const instance = axios.create({
    baseURL,
    withCredentials: true,
    headers: {
      'Content-Type': 'application/json',
    },
  })

  instance.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem(tokenKey) || localStorage.getItem('token')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
      return config
    },
    (error) => Promise.reject(error)
  )

  return instance
}

export const apiAdmin = createApiInstance(
  import.meta.env.VITE_API_ADMIN_URL || 'http://localhost:5173/api/admin',
  'adminToken'
)

export const apiReader = createApiInstance(
  import.meta.env.VITE_API_READER_URL || 'http://localhost:5173/api/reader',
  'readerToken'
)

export const apiWriter = createApiInstance(
  import.meta.env.VITE_API_WRITER_URL || 'http://localhost:5173/api/writer',
  'writerToken'
)
