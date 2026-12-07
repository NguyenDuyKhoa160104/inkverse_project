import { Navigate, Outlet } from 'react-router-dom'
import { getCurrentAdmin } from '../../services/admin.service'
import { getCurrentReader } from '../../services/reader.service'
import { getCurrentWriter } from '../../services/writer.service'

export const AdminProtectedRoute = () => {
  const admin = getCurrentAdmin()
  return admin ? <Outlet /> : <Navigate to="/admin/login" replace />
}

export const AdminGuestRoute = () => {
  const admin = getCurrentAdmin()
  return admin ? <Navigate to="/admin/dashboard" replace /> : <Outlet />
}

export const WriterProtectedRoute = () => {
  const writer = getCurrentWriter()
  return writer ? <Outlet /> : <Navigate to="/writer/login" replace />
}

export const WriterGuestRoute = () => {
  const writer = getCurrentWriter()
  return writer ? <Navigate to="/writer/stories" replace /> : <Outlet />
}

export const ReaderGuestRoute = () => {
  const reader = getCurrentReader()
  return reader ? <Navigate to="/" replace /> : <Outlet />
}
