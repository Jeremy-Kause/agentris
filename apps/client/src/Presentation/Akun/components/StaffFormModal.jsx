import { useState } from 'react'
import { X } from 'lucide-react'
import FormField from '@/components/auth/FormField'
import PasswordInput from '@/components/auth/PasswordInput'
import TextInput from '@/components/auth/TextInput'
import Alert from '@/components/common/Alert'
import SheetDialog from '@/components/common/SheetDialog'
import { Button } from '@/components/ui/button'
import { validateNewAccount } from '@/utils/authValidation'
import { fieldA11yProps } from '@/utils/fieldA11y'

const INITIAL_VALUES = { nama: '', email: '', password: '' }
const PASSWORD_HINT = 'Minimal 8 karakter. Berikan langsung ke staf, jangan lewat grup.'

function StaffFormModal({ onClose, onSave }) {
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

    const validationErrors = validateNewAccount(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      Array.from(event.currentTarget.elements).find((el) => validationErrors[el.name])?.focus()
      return
    }

    setSubmitting(true)
    const result = await onSave?.({
      nama: values.nama.trim(),
      email: values.email.trim().toLowerCase(),
      password: values.password,
    })

    if (result && !result.ok) {
      setFormError(result.error)
      setSubmitting(false)
    }
  }

  return (
    <SheetDialog
      labelledBy="staff-modal-title"
      onClose={onClose}
      className="max-w-md border border-border sm:rounded-2xl"
    >
      <div className="flex shrink-0 items-start justify-between border-b border-border px-5 py-3.5 sm:px-6 sm:py-4">
        <div>
          <h2 id="staff-modal-title" className="text-xl font-bold text-foreground">
            Tambah akun staf
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Staf masuk memakai email dan password ini.
          </p>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClose}
          aria-label="Tutup form akun staf"
          className="touch-target relative -mr-2 size-10 rounded-full text-muted-foreground cursor-pointer"
        >
          <X className="size-5" />
        </Button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6 sm:py-5">
          {formError && <Alert type="error" message={formError} className="text-sm" />}

          <FormField id="staff-nama" label="Nama" error={errors.nama}>
            <TextInput
              {...fieldA11yProps('staff-nama', errors.nama)}
              name="nama"
              autoComplete="off"
              placeholder="Nama staf"
              value={values.nama}
              onChange={handleChange}
              disabled={submitting}
              autoFocus
            />
          </FormField>

          <FormField id="staff-email" label="Email" error={errors.email}>
            <TextInput
              {...fieldA11yProps('staff-email', errors.email)}
              name="email"
              type="email"
              autoComplete="off"
              inputMode="email"
              placeholder="nama@email.com"
              value={values.email}
              onChange={handleChange}
              disabled={submitting}
            />
          </FormField>

          <FormField
            id="staff-password"
            label="Password"
            error={errors.password}
            hint={PASSWORD_HINT}
          >
            <PasswordInput
              {...fieldA11yProps('staff-password', errors.password, PASSWORD_HINT)}
              name="password"
              autoComplete="new-password"
              placeholder="Buat password"
              value={values.password}
              onChange={handleChange}
              disabled={submitting}
            />
          </FormField>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-border px-5 py-3.5 sm:px-6 sm:py-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="h-11 rounded-xl bg-card px-4 text-base font-semibold text-muted-foreground cursor-pointer"
          >
            Batal
          </Button>

          <Button
            type="submit"
            disabled={submitting}
            className="h-11 rounded-xl px-5 text-base font-semibold cursor-pointer"
          >
            {submitting ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </div>
      </form>
    </SheetDialog>
  )
}

export default StaffFormModal
