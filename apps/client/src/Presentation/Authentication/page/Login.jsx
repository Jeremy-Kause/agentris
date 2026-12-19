import { Loader2 } from 'lucide-react'
import AuthLayout from '@/components/auth/AuthLayout'
import FormField from '@/components/auth/FormField'
import PasswordInput from '@/components/auth/PasswordInput'
import TextInput from '@/components/auth/TextInput'
import LoginFeedback from '@/Presentation/Authentication/components/LoginFeedback'
import { useLoginForm } from '@/Presentation/Authentication/hooks/useLoginForm'
import { fieldA11yProps } from '@/utils/fieldA11y'
import './login.css'

function Login() {
  const {
    values,
    errors,
    formError,
    notice,
    submitting,
    lockoutSeconds,
    locked,
    emailRef,
    passwordRef,
    handleChange,
    handleSubmit,
  } = useLoginForm()
  const lockoutLabel = `${String(Math.floor(lockoutSeconds / 60)).padStart(2, '0')}:${String(
    lockoutSeconds % 60,
  ).padStart(2, '0')}`

  return (
    <main className="login-page">
      <AuthLayout
        className="login-auth-layout"
        title="Masuk"
        description="Masuk untuk mencatat dan melihat transaksi warungmu."
        footer="Belum punya akun? Hubungi pemilik warung."
      >
        {notice && (
          <LoginFeedback kind="info" message={notice.message} className="mb-5" />
        )}

        <form
          onSubmit={handleSubmit}
          noValidate
          aria-busy={submitting}
          className="flex flex-col gap-4"
        >
          <FormField id="email" label="Email" error={errors.email}>
            <TextInput
              {...fieldA11yProps('email', errors.email)}
              ref={emailRef}
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              placeholder="nama@email.com"
              value={values.email}
              onChange={handleChange}
              readOnly={submitting}
            />
          </FormField>

          <FormField id="password" label="Password" error={errors.password}>
            <PasswordInput
              {...fieldA11yProps('password', errors.password)}
              ref={passwordRef}
              name="password"
              autoComplete="current-password"
              enterKeyHint="go"
              placeholder="Masukkan password"
              toggleText
              readOnly={submitting}
              value={values.password}
              onChange={handleChange}
            />
          </FormField>

          {formError && <LoginFeedback message={formError} />}

          <button
            type="submit"
            aria-disabled={submitting || locked}
            className="login-submit-button mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-8 py-3 text-base font-semibold text-primary-foreground transition-colors cursor-pointer"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting
              ? 'Memproses...'
              : locked
                ? `Tunggu ${lockoutLabel}`
                : 'Masuk'}
          </button>
        </form>
      </AuthLayout>
    </main>
  )
}

export default Login
