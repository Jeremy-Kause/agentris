import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { AUTH_GUARD_DISABLED } from '@/lib/authConfig'

function OwnerRoute() {
  const { user } = useAuth()

  if (AUTH_GUARD_DISABLED) {
    return <Outlet />
  }

  if (user?.role !== 'owner') {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export default OwnerRoute
