import { lazy, Suspense } from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { Spin } from 'antd'
import { useAuthStore } from './store/auth'
import AppShell from './components/layout/AppShell'

const LoginPage = lazy(() => import('./pages/Login'))
const DashboardPage = lazy(() => import('./pages/Dashboard'))
const UsersPage = lazy(() => import('./pages/Users'))
const DepartmentsPage = lazy(() => import('./pages/Departments'))
const RolesPage = lazy(() => import('./pages/Roles'))
const AuditPage = lazy(() => import('./pages/Audit'))
const ProfilePage = lazy(() => import('./pages/Profile'))
const NotFoundPage = lazy(() => import('./pages/NotFound'))
const ForbiddenPage = lazy(() => import('./pages/Forbidden'))

function RequireAuth() {
  return useAuthStore((state) => state.user) ? <Outlet /> : <Navigate to="/login" replace />
}

function RequirePermission({ permission }: { permission: string }) {
  const allowed = useAuthStore((state) => state.hasPermission(permission))
  return allowed ? <Outlet /> : <Navigate to="/403" replace />
}

export default function App() {
  return (
    <Suspense fallback={<div className="route-loading"><Spin size="large" /></div>}><Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route element={<RequirePermission permission="users" />}><Route path="users" element={<UsersPage />} /></Route>
          <Route element={<RequirePermission permission="departments" />}><Route path="departments" element={<DepartmentsPage />} /></Route>
          <Route element={<RequirePermission permission="roles" />}><Route path="roles" element={<RolesPage />} /></Route>
          <Route element={<RequirePermission permission="audit" />}><Route path="audit" element={<AuditPage />} /></Route>
          <Route path="profile" element={<ProfilePage />} />
          <Route path="403" element={<ForbiddenPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes></Suspense>
  )
}
