import type { ReactElement } from 'react'
import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider, isGuest, useAuth } from './lib/auth'
import { ThemeProvider } from './lib/theme'
import Landing from './pages/Landing'
import SignIn from './pages/auth/SignIn'
import SignUp from './pages/auth/SignUp'
import AppShell, { RequireAuth } from './pages/app/AppShell'
import Dashboard from './pages/app/Dashboard'
import PythonVisualizer from './pages/app/PythonVisualizer'
import SqlVisualizer from './pages/app/SqlVisualizer'
import Lessons from './pages/app/Lessons'
import LessonView from './pages/app/LessonView'
import Profile from './pages/app/Profile'
import NotFound from './pages/NotFound'

/** Scroll to top on navigation, but still honour #hash links on the landing page. */
function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

/** Signed-in users skip the auth pages (guests may still sign up or sign in). */
function GuestOnly({ children }: { children: ReactElement }) {
  const { user } = useAuth()
  return user && !isGuest(user) ? <Navigate to="/app" replace /> : children
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <ScrollManager />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/signin" element={<GuestOnly><SignIn /></GuestOnly>} />
            <Route path="/signup" element={<GuestOnly><SignUp /></GuestOnly>} />
            <Route
              path="/app"
              element={
                <RequireAuth>
                  <AppShell />
                </RequireAuth>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="python" element={<PythonVisualizer />} />
              <Route path="sql" element={<SqlVisualizer />} />
              <Route path="lessons" element={<Lessons />} />
              <Route path="lessons/:slug" element={<LessonView />} />
              <Route path="profile" element={<Profile />} />
              <Route path="*" element={<NotFound inApp />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
