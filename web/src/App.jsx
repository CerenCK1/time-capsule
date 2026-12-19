import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'
import { AuthProvider, useAuth } from './auth.jsx'
import Layout from './components/Layout.jsx'
import { LogoMark } from './components/Logo.jsx'
import { Button, ErrorState, Spinner } from './components/ui/index.js'
import Login from './pages/Login.jsx'
import StudentHome from './pages/StudentHome.jsx'
import StudentCapsule from './pages/StudentCapsule.jsx'
import Report from './pages/Report.jsx'
import TeacherHome from './pages/TeacherHome.jsx'
import TeacherCapsule from './pages/TeacherCapsule.jsx'
import CapsuleForm from './pages/CapsuleForm.jsx'
import DesignSystem from './pages/DesignSystem.jsx'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/giris" element={<GuestOnly><Login /></GuestOnly>} />
          {import.meta.env.DEV && <Route path="/tasarim" element={<DesignSystem />} />}
          <Route element={<RequireAuth><Layout /></RequireAuth>}>
            <Route index element={<ByRole student={<StudentHome />} teacher={<TeacherHome />} />} />
            <Route path="kapsul/yeni" element={<ByRole student={<Navigate to="/" replace />} teacher={<CapsuleForm />} />} />
            <Route path="kapsul/:id" element={<ByRole student={<StudentCapsule />} teacher={<TeacherCapsule />} />} />
            <Route path="rapor/:analysisId" element={<Report />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

// Sends signed-out visitors to /giris and remembers where they were going.
function RequireAuth({ children }) {
  const { user, me, meError, loading, refreshMe, logout, loggedOut } = useAuth()
  const location = useLocation()

  if (loading) return <FullScreenLoading />
  if (!user) return <Navigate to="/giris" replace state={loggedOut ? null : { from: location }} />
  if (!me) {
    return (
      <div className="grid min-h-screen place-items-center p-4">
        <div>
          <ErrorState
            title="Hesabın açılamadı"
            message={meError?.message ?? 'Hesap bilgileri alınamadı.'}
            onRetry={refreshMe}
          />
          <div className="-mt-8 text-center">
            <Button variant="ghost" onClick={logout}>
              Çıkış yap
            </Button>
          </div>
        </div>
      </div>
    )
  }
  return children
}

// Signed-in users who open /giris go back to where they came from.
function GuestOnly({ children }) {
  const { user } = useAuth()
  const location = useLocation()
  if (user === undefined) return <FullScreenLoading />
  if (user) return <Navigate to={location.state?.from?.pathname ?? '/'} replace />
  return children
}

function ByRole({ student, teacher }) {
  const { me } = useAuth()
  return me.role === 'teacher' ? teacher : student
}

function FullScreenLoading() {
  return (
    <div className="grid min-h-screen place-items-center">
      <div className="flex flex-col items-center gap-4 text-brand-600">
        <LogoMark className="size-12 animate-pulse" />
        <Spinner />
      </div>
    </div>
  )
}
