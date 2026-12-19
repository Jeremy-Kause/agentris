import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '@/apis/axiosClient'
import { useAuth } from '@/hooks/useAuth'
import { validateLogin } from '@/utils/authValidation'

function getLockoutSeconds(error) {
  const headers = error?.response?.headers
  const retryAfter = headers?.['retry-after']

  if (retryAfter) {
    const seconds = Number(retryAfter)
    if (Number.isFinite(seconds) && seconds > 0) return Math.min(seconds, 15 * 60)

    const dateSeconds = Math.ceil((Date.parse(retryAfter) - Date.now()) / 1000)
    if (Number.isFinite(dateSeconds) && dateSeconds > 0) return Math.min(dateSeconds, 15 * 60)
  }

  const rateLimitReset = headers?.ratelimit?.match(/reset=(\d+)/i)
  const rateLimitSeconds = Number(rateLimitReset?.[1])
  if (Number.isFinite(rateLimitSeconds) && rateLimitSeconds > 0) {
    return Math.min(rateLimitSeconds, 15 * 60)
  }

  const message = error?.response?.data?.message ?? ''
  const minutes = message.match(/coba lagi dalam\s+(\d+)\s+menit/i)
  return minutes ? Math.min(Number(minutes[1]) * 60, 15 * 60) : 15 * 60
}

export function useLoginForm() {
  const location = useLocation()
  const navigate = useNavigate()
  const { login, sessionExpired, clearSessionExpired } = useAuth()

  const [values, setValues] = useState({
    email: '',
    password: '',
  })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [lockoutSeconds, setLockoutSeconds] = useState(0)
  const [lockoutError, setLockoutError] = useState(false)
  const emailRef = useRef(null)
  const passwordRef = useRef(null)
  const submittingRef = useRef(false)
  const locked = lockoutSeconds > 0

  useEffect(() => {
    if (!locked) return undefined

    const interval = window.setInterval(() => {
      setLockoutSeconds((remaining) => Math.max(remaining - 1, 0))
    }, 1000)

    return () => window.clearInterval(interval)
  }, [locked])

  const notice = sessionExpired
    ? { type: 'info', message: 'Sesi kamu sudah berakhir. Silakan masuk kembali.' }
    : null

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    if (!locked) setFormError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submittingRef.current || locked) return

    setLockoutError(false)
    setFormError('')

    const validationErrors = validateLogin(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      const invalidInput = validationErrors.email ? emailRef.current : passwordRef.current
      window.requestAnimationFrame(() => invalidInput?.focus())
      return
    }

    submittingRef.current = true
    setSubmitting(true)
    setFormError('')
    try {
      await login({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      })
      clearSessionExpired()
      navigate(location.state?.from?.pathname || '/', { replace: true })
    } catch (error) {
      submittingRef.current = false
      setFormError(getErrorMessage(error, 'Gagal masuk. Silakan coba lagi.'))
      if (error.response?.status === 429) {
        setLockoutError(true)
        setLockoutSeconds(getLockoutSeconds(error))
      } else {
        setLockoutError(false)
        window.requestAnimationFrame(() => passwordRef.current?.focus())
      }
      setSubmitting(false)
    }
  }

  return {
    values,
    errors,
    formError: lockoutError && !locked ? '' : formError,
    notice,
    submitting,
    lockoutSeconds,
    locked,
    emailRef,
    passwordRef,
    handleChange,
    handleSubmit,
  }
}
