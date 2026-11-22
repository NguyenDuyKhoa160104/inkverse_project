import { useState } from 'react'
import Dashboard from './pages/Admin/Dashboard.jsx'
import ReaderManagement from './pages/Admin/ReaderManagement.jsx'
import WriterManagement from './pages/Admin/WriterManagement.jsx'

function App() {
  const [activePage, setActivePage] = useState('dashboard')

  return (
    <div>
      {activePage === 'dashboard' && <Dashboard onNavigate={setActivePage} />}
      {activePage === 'readers' && <ReaderManagement onNavigate={setActivePage} />}
      {activePage === 'writers' && <WriterManagement onNavigate={setActivePage} />}
    </div>
  )
}

export default App
