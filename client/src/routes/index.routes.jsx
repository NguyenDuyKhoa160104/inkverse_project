import { createBrowserRouter, createRoutesFromElements, Link, Route } from 'react-router-dom'
import WriterRoutes from './writer.routes'
import ReaderRoutes from './reader.routes'
import AdminRoutes from './admin.routes'

const NotFound = () => (
  <div className="min-h-screen bg-[#F4F7FE] flex flex-col items-center justify-center p-6 text-center space-y-3">
    <h2 className="text-3xl font-bold text-slate-900">404 — Không tìm thấy trang</h2>
    <Link to="/" className="text-sm font-semibold text-[#1976D2] hover:underline">
      ← Quay về Trang chủ
    </Link>
  </div>
)

const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      {ReaderRoutes}
      {WriterRoutes}
      {AdminRoutes}
      <Route path="*" element={<NotFound />} />
    </>
  )
)

export default router
