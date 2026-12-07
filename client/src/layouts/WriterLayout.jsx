import { Outlet } from 'react-router-dom'
import WriterHeader from '../components/layouts/Writer/Header'
import WriterFooter from '../components/layouts/Writer/Footer'
import WriterSidebar from '../components/layouts/Writer/Sidebar'

const WriterLayout = () => {
  return (
    <div className="min-h-screen flex bg-[#F4F7FE] text-slate-800">
      <WriterSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <WriterHeader />
        <main className="flex-1 px-6 py-6 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
        <WriterFooter />
      </div>
    </div>
  )
}

export default WriterLayout
