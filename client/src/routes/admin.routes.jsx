import { Navigate, Route } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import Dashboard from '../pages/Admin/Dashboard'
import ReaderManagement from '../pages/Admin/ReaderManagement'
import WriterManagement from '../pages/Admin/WriterManagement'
import CategoryManagement from '../pages/Admin/CategoryManagement'
import ContentModeration from '../pages/Admin/ContentModeration'
import AccountRoleManagement from '../pages/Admin/AccountRoleManagement'
import AdminLogin from '../pages/Auth/AdminLogin'
import ProfileSettings from '../pages/Account/ProfileSettings'
import RevenueShareSettings from '../pages/Admin/RevenueShareSettings'
import { AdminGuestRoute, AdminProtectedRoute, AdminSuperAdminRoute } from '../components/guards/RouteGuards'

const AdminRoutes = (
  <>
    <Route element={<AdminGuestRoute />}>
      <Route path="/admin/login" element={<AdminLogin />} />
    </Route>

    <Route element={<AdminProtectedRoute />}>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="profile" element={<ProfileSettings accountType="admin" />} />
        <Route path="stories" element={<ContentModeration defaultTab="chapters" />} />
        <Route path="ai-moderation" element={<Navigate to="/admin/stories" replace />} />
        <Route path="categories" element={<CategoryManagement />} />
        <Route path="readers" element={<ReaderManagement />} />
        <Route path="writers" element={<WriterManagement />} />
        <Route element={<AdminSuperAdminRoute />}>
          <Route path="accounts" element={<AccountRoleManagement />} />
          <Route path="revenue-share" element={<RevenueShareSettings />} />
        </Route>
      </Route>
    </Route>
  </>
)

export default AdminRoutes
