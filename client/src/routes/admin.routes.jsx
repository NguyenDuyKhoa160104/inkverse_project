import { Navigate, Route } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import Dashboard from '../pages/Admin/Dashboard'
import ReaderManagement from '../pages/Admin/ReaderManagement'
import WriterManagement from '../pages/Admin/WriterManagement'
import CategoryManagement from '../pages/Admin/CategoryManagement'
import ContentModeration from '../pages/Admin/ContentModeration'
import AdminLogin from '../pages/Auth/AdminLogin'
import { AdminGuestRoute, AdminProtectedRoute } from '../components/guards/RouteGuards'

const AdminRoutes = (
  <>
    <Route element={<AdminGuestRoute />}>
      <Route path="/admin/login" element={<AdminLogin />} />
    </Route>

    <Route element={<AdminProtectedRoute />}>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="stories" element={<ContentModeration defaultTab="chapters" />} />
        <Route path="ai-moderation" element={<Navigate to="/admin/stories" replace />} />
        <Route path="categories" element={<CategoryManagement />} />
        <Route path="readers" element={<ReaderManagement />} />
        <Route path="writers" element={<WriterManagement />} />
      </Route>
    </Route>
  </>
)

export default AdminRoutes
