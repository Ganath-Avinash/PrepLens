import type { ReactElement } from 'react'
import { lazy, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider, isGuest, useAuth } from './lib/auth'
import { ThemeProvider } from './lib/theme'
import { SkyBackground } from './components/SkyBackground'
import { ThemeCord } from './components/ThemeCord'
import Landing from './pages/Landing'
import SignIn from './pages/auth/SignIn'
import SignUp from './pages/auth/SignUp'
import AppShell, { RequireAuth } from './pages/app/AppShell'
import NotFound from './pages/NotFound'
import { lessonBySlug } from './data/lessons'

// App screens are split into their own chunks, so the landing page does not download the editor or engines.
const Dashboard = lazy(() => import('./pages/app/Dashboard'))
const DsaPlayground = lazy(() => import('./pages/app/dsa/Playground'))
const FindBug = lazy(() => import('./pages/app/dsa/FindBug'))
const DbmsPlayground = lazy(() => import('./pages/app/dbms/Playground'))
const SqlInterview = lazy(() => import('./pages/app/dbms/Interview'))
const Lessons = lazy(() => import('./pages/app/Lessons'))
const LessonView = lazy(() => import('./pages/app/LessonView'))
const Profile = lazy(() => import('./pages/app/Profile'))
const Gallery = lazy(() => import('./pages/app/practice/Gallery'))
const Revision = lazy(() => import('./pages/app/practice/Revision'))
const Saved = lazy(() => import('./pages/app/practice/Saved'))
const InterviewHub = lazy(() => import('./pages/app/interview/InterviewHub'))
const LibraryPlaceholder = lazy(() => import('./pages/app/interview/LibraryPlaceholder'))

const TITLES: Record<string, string> = {
  '/': 'YourPrepBuddy: watch your code run',
  '/signin': 'Sign in',
  '/signup': 'Create an account',
  '/app': 'Dashboard',
  '/app/dsa/learn': 'DSA lessons',
  '/app/dsa/playground': 'DSA playground',
  '/app/dsa/bugs': 'Find the bug',
  '/app/dbms/learn': 'DBMS lessons',
  '/app/dbms/playground': 'SQL playground',
  '/app/dbms/interview': 'SQL interview questions',
  '/app/lessons': 'Lessons',
  '/app/profile': 'Profile',
  '/app/gallery': 'Example gallery',
  '/app/revision': 'Revision',
  '/app/saved': 'Saved',
  '/app/interview': 'Interview prep',
  '/app/interview/python': 'Python interview questions',
  '/app/interview/sql': 'SQL interview questions',
}

function titleFor(pathname: string) {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/') return TITLES['/']
  const lesson = path.startsWith('/app/lessons/') ? lessonBySlug(path.split('/')[3]) : undefined
  const page = lesson?.title ?? TITLES[path] ?? 'Page not found'
  return `${page} · YourPrepBuddy`
}

/** Scroll to top on navigation, but still honour #hash links on the landing page. */
function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  useEffect(() => {
    document.title = titleFor(pathname)
  }, [pathname])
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
      <SkyBackground />
      <ThemeCord />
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
              <Route path="dsa/learn" element={<Lessons track="python" />} />
              <Route path="dsa/playground" element={<DsaPlayground />} />
              <Route path="dsa/bugs" element={<FindBug />} />
              <Route path="dbms/learn" element={<Lessons track="sql" />} />
              <Route path="dbms/playground" element={<DbmsPlayground />} />
              <Route path="dbms/interview" element={<SqlInterview />} />
              <Route path="python" element={<Navigate to="/app/dsa/playground" replace />} />
              <Route path="sql" element={<Navigate to="/app/dbms/playground" replace />} />
              <Route path="lessons" element={<Lessons />} />
              <Route path="lessons/:slug" element={<LessonView />} />
              <Route path="profile" element={<Profile />} />
              <Route path="gallery" element={<Gallery />} />
              <Route path="revision" element={<Revision />} />
              <Route path="saved" element={<Saved />} />
              <Route path="interview" element={<InterviewHub />} />
              <Route path="interview/python" element={<LibraryPlaceholder track="python" />} />
              <Route path="interview/sql" element={<LibraryPlaceholder track="sql" />} />
              <Route path="*" element={<NotFound inApp />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
