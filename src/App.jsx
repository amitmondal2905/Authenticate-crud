
import { RouterProvider } from 'react-router-dom'
import './App.css'
import Route from './routes/Route'
import { Toaster } from 'sonner'

function App() {
 

  return (
    <>
    <Toaster position="top-right"/>
     <RouterProvider router={Route} />
    </>
  )
}

export default App
