import { AlertCircle, Clock3 } from 'lucide-react'

function LoginFeedback({ kind = 'error', message, className = '' }) {
  if (!message) return null

  const isInfo = kind === 'info'
  const Icon = isInfo ? Clock3 : AlertCircle

  return (
    <div
      role={isInfo ? 'status' : 'alert'}
      className={`login-feedback ${isInfo ? 'login-feedback-info' : 'login-feedback-error'} ${className}`}
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      <p>{message}</p>
    </div>
  )
}

export default LoginFeedback
