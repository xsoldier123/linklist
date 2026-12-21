import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import Home from './Home.jsx'
import './index.css'

// Admin code (and Firebase Auth) downloads only on /admin or /login
const Admin = lazy(() => import('./Admin.jsx'))
const isAdminRoute = /^\/(admin|login)\/?$/.test(location.pathname)

createRoot(document.getElementById('root')).render(
  <Suspense fallback={<p className="p-6">Loading…</p>}>
    {isAdminRoute ? <Admin /> : <Home />}
  </Suspense>
)
