import { LoaderCircle } from 'lucide-react'
import AuthLayout from './AuthLayout'

function LoginSessionLoader({ showContinue, onContinue }) {
  return (
    <main className="login-page">
      <AuthLayout
        className="login-auth-layout"
        title="Masuk"
        description="Masuk untuk mencatat dan melihat transaksi warungmu."
      >
        <div className="login-session-skeleton" aria-hidden="true">
          {[0, 1].map((field) => (
            <div className="login-session-field" key={field}>
              <span className="login-skeleton-label" />
              <span className="login-skeleton-input" />
            </div>
          ))}
        </div>

        <div className="login-session-status" role="status" aria-live="polite">
          <p>
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
            {showContinue ? 'Masih memeriksa sesi...' : 'Memeriksa sesi...'}
          </p>
          {showContinue && (
            <button type="button" onClick={onContinue}>
              Lanjut ke formulir masuk
            </button>
          )}
          {!showContinue && <span className="login-session-button-placeholder" aria-hidden="true" />}
        </div>
      </AuthLayout>
    </main>
  )
}

export default LoginSessionLoader
