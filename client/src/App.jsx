import { RouterProvider } from 'react-router-dom'
import router from './routes/index.routes'
import ToastViewport from './components/ToastViewport'
import './App.css'

function App() {
  return (
    <>
      <RouterProvider router={router} />
      <ToastViewport />
    </>
  )
}

export default App
