import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'
import { AuthProvider, useAuth } from './auth.jsx'
import Layout from './components/Layout.jsx'
import Login from './Login.jsx'
import StudentHome from './pages/StudentHome.jsx'
import StudentCapsule from './pages/StudentCapsule.jsx'
import Report from './pages/Report.jsx'
import TeacherHome from './pages/TeacherHome.jsx'
import TeacherCapsule from './pages/TeacherCapsule.jsx'
import CapsuleForm from './pages/CapsuleForm.jsx'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/giris" element={<GuestOnly><Login /></GuestOnly>} />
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
  const { user, me, meError, loading, refreshMe, logout } = useAuth()
  const location = useLocation()

  if (loading) return <FullScreenMessage>Yükleniyor…</FullScreenMessage>
  if (!user) return <Navigate to="/giris" replace state={{ from: location }} />
  if (!me) {
    return (
      <FullScreenMessage>
        <p className="text-slate-700">{meError?.message ?? 'Hesap bilgileri alınamadı.'}</p>
        <div className="mt-4 flex justify-center gap-2">
          <button onClick={refreshMe} className="rounded-lg bg-slate-900 px-3 py-1.5 text-white">
            Tekrar dene
          </button>
          <button onClick={logout} className="rounded-lg border border-slate-300 px-3 py-1.5">
            Çıkış yap
          </button>
        </div>
      </FullScreenMessage>
    )
  }
  return children
}

// Signed-in users who open /giris go back to where they came from.
function GuestOnly({ children }) {
  const { user } = useAuth()
  const location = useLocation()
  if (user === undefined) return <FullScreenMessage>Yükleniyor…</FullScreenMessage>
  if (user) return <Navigate to={location.state?.from?.pathname ?? '/'} replace />
  return children
}

function ByRole({ student, teacher }) {
  const { me } = useAuth()
  return me.role === 'teacher' ? teacher : student
}

function FullScreenMessage({ children }) {
  return <div className="grid min-h-screen place-items-center p-8 text-center text-slate-500">{children}</div>
}
