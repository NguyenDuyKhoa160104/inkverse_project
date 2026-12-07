import { Navigate, Route } from 'react-router-dom'
import WriterLayout from '../layouts/WriterLayout'
import StoriesManagement from '../pages/Writer/StoriesManagement'
import StoryForm from '../pages/Writer/StoryForm'
import ChaptersManagement from '../pages/Writer/ChaptersManagement'
import ChapterForm from '../pages/Writer/ChapterForm'
import CommentsReviewsManagement from '../pages/Writer/CommentsReviewsManagement'
import WriterAuth from '../pages/Auth/WriterAuth'
import { WriterGuestRoute, WriterProtectedRoute } from '../components/guards/RouteGuards'

const WriterDashboard = () => (
  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
    <h2 className="text-xl font-bold text-slate-900">Bàn làm việc Tác giả</h2>
    <p className="text-sm text-slate-500 mt-1">Chọn "Quản lý truyện" ở thanh bên để bắt đầu sáng tác.</p>
  </div>
)
const WriterAnalytics = () => (
  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
    <h2 className="text-xl font-bold text-slate-900">Thống kê &amp; Doanh thu</h2>
    <p className="text-sm text-slate-500 mt-1">Báo cáo doanh thu Xu và lượt xem tác phẩm.</p>
  </div>
)

const WriterRoutes = (
  <>
    <Route element={<WriterGuestRoute />}>
      <Route path="/writer/login" element={<WriterAuth initialMode="login" />} />
      <Route path="/writer/register" element={<WriterAuth initialMode="register" />} />
    </Route>

    <Route element={<WriterProtectedRoute />}>
      <Route path="/writer" element={<WriterLayout />}>
        <Route index element={<Navigate to="/writer/stories" replace />} />
        <Route path="dashboard" element={<WriterDashboard />} />
        <Route path="analytics" element={<WriterAnalytics />} />
        <Route path="stories" element={<StoriesManagement />} />
        <Route path="stories/new" element={<StoryForm />} />
        <Route path="stories/:storyId/edit" element={<StoryForm />} />
        <Route path="stories/:storyId/chapters" element={<ChaptersManagement />} />
        <Route path="stories/:storyId/chapters/new" element={<ChapterForm />} />
        <Route path="stories/:storyId/chapters/:chapterId/edit" element={<ChapterForm />} />
        <Route path="comments" element={<CommentsReviewsManagement />} />
      </Route>
    </Route>
  </>
)

export default WriterRoutes
