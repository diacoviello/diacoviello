import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing/Landing.jsx'
import MusicaApp from './musica/MusicaApp.jsx'
import TechneApp from './techne/TechneApp.jsx'
import ScrollToTop from './components/ScrollToTop.jsx'

// The content admin only exists under `npm run dev`. In a production build
// import.meta.env.DEV is false, so this import (and the whole admin) is
// dropped from the bundle and /admin falls through to the redirect below.
const AdminApp = import.meta.env.DEV ? lazy(() => import('./admin/AdminApp.jsx')) : null

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/lamusica/*" element={<MusicaApp />} />
        <Route path="/techne/*" element={<TechneApp />} />
        {AdminApp && (
          <Route
            path="/admin/*"
            element={
              <Suspense fallback={null}>
                <AdminApp />
              </Suspense>
            }
          />
        )}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App
