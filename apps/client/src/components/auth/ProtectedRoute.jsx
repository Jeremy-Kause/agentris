import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { AUTH_GUARD_DISABLED } from '@/lib/authConfig'
import SessionLoader from './SessionLoader'

function ProtectedRoute() {
  const { status } = useAuth()
  const location = useLocation()

  if (AUTH_GUARD_DISABLED) {
    return <Outlet />
  }

  if (status === 'checking') {
    return <SessionLoader />
  }

  if (status !== 'authenticated') {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}

export default ProtectedRoute
