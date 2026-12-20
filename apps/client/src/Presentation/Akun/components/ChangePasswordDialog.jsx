import { useState } from 'react'
import { X } from 'lucide-react'
import FormField from '@/components/auth/FormField'
import PasswordInput from '@/components/auth/PasswordInput'
import Alert from '@/components/common/Alert'
import SheetDialog from '@/components/common/SheetDialog'
import { validateChangePassword } from '@/utils/authValidation'
import { fieldA11yProps } from '@/utils/fieldA11y'

const INITIAL_VALUES = { passwordLama: '', passwordBaru: '' }

function ChangePasswordDialog({ onClose, onSave }) {
  const [values, setValues] = useState(INITIAL_VALUES)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setFormError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return

    const validationErrors = validateChangePassword(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setSubmitting(true)
    const result = await onSave(values)
    if (result.ok) return

    // Server menjawab 400 "Password sekarang salah": tampilkan di kolomnya, bukan di atas form.
    if (/sekarang salah/i.test(result.error)) {
      setErrors({ passwordLama: result.error })
    } else {
      setFormError(result.error)
    }
    setSubmitting(false)
  }

  return (
    <SheetDialog
      labelledBy="password-modal-title"
      onClose={onClose}
      className="max-w-md border border-border sm:rounded-2xl"
    >
      <div className="flex shrink-0 items-start justify-between border-b border-border px-5 py-3.5 sm:px-6 sm:py-4">
        <div>
          <h2 id="password-modal-title" className="text-xl font-bold text-foreground">
            Ganti password
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Kamu tetap masuk di perangkat ini. Perangkat lain diminta masuk lagi.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup form ganti password"
          className="touch-target relative -mr-2 grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6 sm:py-5">
          {formError && <Alert type="error" message={formError} className="text-sm" />}

          <FormField id="password-lama" label="Password sekarang" error={errors.passwordLama}>
            <PasswordInput
              {...fieldA11yProps('password-lama', errors.passwordLama)}
              name="passwordLama"
              autoComplete="current-password"
              placeholder="Password sekarang"
              value={values.passwordLama}
              onChange={handleChange}
              disabled={submitting}
              autoFocus
            />
          </FormField>

          <FormField
            id="password-baru"
            label="Password baru"
            error={errors.passwordBaru}
            hint="Minimal 8 karakter."
          >
            <PasswordInput
              {...fieldA11yProps('password-baru', errors.passwordBaru, 'Minimal 8 karakter.')}
              name="passwordBaru"
              autoComplete="new-password"
              placeholder="Buat password baru"
              value={values.passwordBaru}
              onChange={handleChange}
              disabled={submitting}
            />
          </FormField>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-border px-5 py-3.5 sm:px-6 sm:py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border bg-card px-4 py-2.5 text-base font-semibold text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-primary px-5 py-2.5 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </form>
    </SheetDialog>
  )
}

export default ChangePasswordDialog
