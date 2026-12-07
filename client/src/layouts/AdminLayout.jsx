import { Outlet } from 'react-router-dom'
import AdminHeader from '../components/layouts/Admin/Header'
import AdminFooter from '../components/layouts/Admin/Footer'
import AdminSidebar from '../components/layouts/Admin/Sidebar'

const AdminLayout = () => {
  return (
    <div className="min-h-screen flex bg-[#F4F7FE] text-slate-800">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader />
        <main className="flex-1 px-6 py-6 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
        <AdminFooter />
      </div>
    </div>
  )
}

export default AdminLayout
