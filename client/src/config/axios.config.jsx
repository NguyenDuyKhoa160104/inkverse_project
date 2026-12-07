import axios from 'axios'

const roleSessions = {
  reader: { tokenKey: 'readerToken', userKey: 'readerUser', loginPath: '/login', homePath: '/' },
  writer: { tokenKey: 'writerToken', userKey: 'writerUser', loginPath: '/writer/login', homePath: '/writer/stories' },
  manager: { tokenKey: 'adminToken', userKey: 'adminUser', loginPath: '/admin/login', homePath: '/admin/dashboard' },
}

const storePendingToast = (message) => {
  if (message) sessionStorage.setItem('pendingAppToast', message)
}

const clearSession = ({ tokenKey, userKey }) => {
  localStorage.removeItem(tokenKey)
  localStorage.removeItem(userKey)
  sessionStorage.removeItem(tokenKey)
  sessionStorage.removeItem(userKey)
}

const createApiInstance = (baseURL, tokenKey, sessionConfig = null) => {
  const instance = axios.create({
    baseURL,
    withCredentials: true,
    headers: {
      'Content-Type': 'application/json',
    },
  })

  instance.interceptors.request.use(
    (config) => {
      if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
        config.headers.delete?.('Content-Type')
        if (config.headers['Content-Type']) delete config.headers['Content-Type']
      }
      const token = localStorage.getItem(tokenKey) || sessionStorage.getItem(tokenKey) || localStorage.getItem('token')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
      return config
    },
    (error) => Promise.reject(error)
  )

  if (sessionConfig) {
    instance.interceptors.response.use(
      (response) => response,
      (error) => {
        const responseData = error.response?.data
        if (responseData?.code === 'ACCOUNT_ROLE_CHANGED' && responseData?.role) {
          const destination = roleSessions[responseData.role]
          if (destination) {
            const remembered = Boolean(localStorage.getItem(tokenKey))
            clearSession(sessionConfig || { tokenKey, userKey: `${tokenKey.replace('Token', '')}User` })
            if (responseData.token && responseData.user) {
              clearSession(destination)
              const storage = remembered ? localStorage : sessionStorage
              storage.setItem(destination.tokenKey, responseData.token)
              storage.setItem(destination.userKey, JSON.stringify(responseData.user))
            }
            storePendingToast(responseData.notification || 'Tài khoản của bạn đã được thay đổi quyền')
            window.dispatchEvent(new Event('auth-change'))
            window.location.replace(responseData.token ? destination.homePath : destination.loginPath)
          }
        } else if (sessionConfig && ['ACCOUNT_LOCKED', 'SESSION_REVOKED'].includes(responseData?.code)) {
          const isLoginRequest = /\/login(?:\?|$)/.test(error.config?.url || '')
          if (!isLoginRequest) {
            localStorage.removeItem(tokenKey)
            localStorage.removeItem(sessionConfig.userKey)
            sessionStorage.removeItem(tokenKey)
            sessionStorage.removeItem(sessionConfig.userKey)
            sessionStorage.setItem(sessionConfig.noticeKey, responseData.message || 'Tài khoản của bạn đã bị khóa.')
            window.dispatchEvent(new Event('auth-change'))

            if (window.location.pathname !== sessionConfig.loginPath) {
              window.location.replace(sessionConfig.loginPath)
            }
          }
        }
        return Promise.reject(error)
      }
    )
  }

  return instance
}

export const apiAdmin = createApiInstance(
  import.meta.env.VITE_API_ADMIN_URL || 'http://localhost:5173/api/admin',
  'adminToken',
  { userKey: 'adminUser', noticeKey: 'adminLockNotice', loginPath: '/admin/login' }
)

export const apiReader = createApiInstance(
  import.meta.env.VITE_API_READER_URL || 'http://localhost:5173/api/reader',
  'readerToken',
  { userKey: 'readerUser', noticeKey: 'readerLockNotice', loginPath: '/login' }
)

export const apiWriter = createApiInstance(
  import.meta.env.VITE_API_WRITER_URL || 'http://localhost:5173/api/writer',
  'writerToken',
  { userKey: 'writerUser', noticeKey: 'writerLockNotice', loginPath: '/writer/login' }
)
