import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { apiAdmin, apiReader, apiWriter } from '../../config/axios.config'
import { getCurrentAdmin } from '../../services/admin.service'
import { getCurrentReader } from '../../services/reader.service'
import { getCurrentWriter } from '../../services/writer.service'

const sessionVerifiers = {
  admin: () => apiAdmin.get('/session'),
  reader: () => apiReader.get('/session'),
  writer: () => apiWriter.get('/session'),
}

export const AdminProtectedRoute = () => {
  const admin = getCurrentAdmin()
  return admin ? <SessionRouteGuard currentUser={admin} sessionRole="admin" loginPath="/admin/login" /> : <Navigate to="/admin/login" replace />
}

export const AdminSuperAdminRoute = () => {
  const admin = getCurrentAdmin()
  return admin?.role === 2 || admin?.role === '2'
    ? <Outlet />
    : <Navigate to="/admin/dashboard" replace />
}

export const AdminGuestRoute = () => {
  const admin = getCurrentAdmin()
  return admin ? <Navigate to="/admin/dashboard" replace /> : <Outlet />
}

export const WriterProtectedRoute = () => {
  const writer = getCurrentWriter()
  return writer ? <SessionRouteGuard currentUser={writer} sessionRole="writer" loginPath="/writer/login" /> : <Navigate to="/writer/login" replace />
}

export const WriterGuestRoute = () => {
  const writer = getCurrentWriter()
  return writer ? <Navigate to="/writer/stories" replace /> : <Outlet />
}

export const ReaderProtectedRoute = () => {
  const reader = getCurrentReader()
  return reader ? <SessionRouteGuard currentUser={reader} sessionRole="reader" loginPath="/login" /> : <Navigate to="/login" replace />
}

const SessionRouteGuard = ({ currentUser, sessionRole, loginPath }) => {
  const location = useLocation()
  const [checkedPath, setCheckedPath] = useState('')

  useEffect(() => {
    let active = true
    setCheckedPath('')
    sessionVerifiers[sessionRole]()
      .catch(() => {})
      .finally(() => {
        if (active) setCheckedPath(location.pathname)
      })
    return () => { active = false }
  }, [currentUser?._id, location.pathname, loginPath, sessionRole])

  if (!currentUser) return <Navigate to={loginPath} replace />
  if (checkedPath !== location.pathname) {
    return <div className="min-h-[50vh] flex items-center justify-center text-sm text-slate-500">Đang xác thực phiên làm việc...</div>
  }
  return <Outlet />
}

export const ReaderGuestRoute = () => {
  const reader = getCurrentReader()
  return reader ? <Navigate to="/" replace /> : <Outlet />
}
