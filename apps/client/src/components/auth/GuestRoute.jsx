import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import LoginSessionLoader from './LoginSessionLoader'

// Halaman login hanya untuk pengguna yang belum masuk.
function GuestRoute() {
  const { status } = useAuth()
  const location = useLocation()
  const [showContinue, setShowContinue] = useState(false)
  const [continueToLogin, setContinueToLogin] = useState(false)

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Masuk · Agentris'
    return () => {
      document.title = previousTitle
    }
  }, [])

  useEffect(() => {
    if (status !== 'checking') return undefined

    const timer = window.setTimeout(() => setShowContinue(true), 6000)
    return () => window.clearTimeout(timer)
  }, [status])

  if (status === 'checking' && !continueToLogin) {
    return (
      <LoginSessionLoader
        showContinue={showContinue}
        onContinue={() => setContinueToLogin(true)}
      />
    )
  }

  if (status === 'authenticated') {
    const target = location.state?.from?.pathname || '/'
    return <Navigate to={target} replace />
  }

  return <Outlet />
}

export default GuestRoute
