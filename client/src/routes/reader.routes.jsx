import { Navigate, Route } from 'react-router-dom'
import ReaderLayout from '../layouts/ReaderLayout'
import ReaderHome from '../pages/Reader/Home'
import StoryDetail from '../pages/Reader/StoryDetail'
import ChapterReader from '../pages/Reader/ChapterReader'
import Explore from '../pages/Reader/Explore'
import Rankings from '../pages/Reader/Rankings'
import Library from '../pages/Reader/Library'
import Topup from '../pages/Reader/Topup'
import ProfileSettings from '../pages/Account/ProfileSettings'
import ReaderAuth from '../pages/Auth/ReaderAuth'
import { ReaderGuestRoute, ReaderProtectedRoute } from '../components/guards/RouteGuards'

const ReaderRoutes = (
  <>
    <Route element={<ReaderGuestRoute />}>
      <Route path="/login" element={<ReaderAuth initialMode="login" />} />
      <Route path="/register" element={<ReaderAuth initialMode="register" />} />
      <Route path="/reader/login" element={<ReaderAuth initialMode="login" />} />
      <Route path="/reader/register" element={<ReaderAuth initialMode="register" />} />
    </Route>

    <Route path="/" element={<ReaderLayout />}>
      <Route index element={<ReaderHome />} />
      <Route path="stories/:storyId" element={<StoryDetail />} />
      <Route path="stories/:storyId/chapters/:chapterId" element={<ChapterReader />} />
      <Route element={<ReaderProtectedRoute />}>
        <Route path="explore" element={<Explore />} />
        <Route path="rankings" element={<Rankings />} />
        <Route path="search" element={<ReaderHome />} />
        <Route path="library" element={<Library />} />
        <Route path="topup" element={<Topup />} />
        <Route path="profile" element={<ProfileSettings accountType="reader" />} />
      </Route>
    </Route>

    <Route path="/reader" element={<Navigate to="/" replace />} />
  </>
)

export default ReaderRoutes
