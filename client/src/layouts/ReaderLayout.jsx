import { Outlet } from 'react-router-dom'
import ReaderHeader from '../components/layouts/Reader/Header'
import ReaderFooter from '../components/layouts/Reader/Footer'

const ReaderLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FE] text-slate-800">
      <ReaderHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-7">
        <Outlet />
      </main>
      <ReaderFooter />
    </div>
  )
}

export default ReaderLayout
