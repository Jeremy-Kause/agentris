import { useState } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { CalendarDays, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { formatFullDate, getTodayLocalDate } from '@/utils/date'
import { REVIEW_SOURCES } from '@/utils/reviews'

function AddReviewModal({ onClose, onSubmit }) {
  const [sumber, setSumber] = useState('gofood')
  const [tanggal, setTanggal] = useState(getTodayLocalDate)
  const [isiUlasan, setIsiUlasan] = useState('')
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const trimmedLength = isiUlasan.trim().length
  const canSubmit = trimmedLength >= 5 && Boolean(tanggal) && !isSubmitting

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors = {}
    if (trimmedLength < 5) {
      nextErrors.isiUlasan = 'Isi ulasan minimal 5 karakter.'
    }
    if (!tanggal) {
      nextErrors.tanggal = 'Tanggal ulasan wajib diisi.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setIsSubmitting(true)
    const result = await onSubmit?.({
      sumber,
      tanggal,
      isiUlasan,
    })
    setIsSubmitting(false)

    if (result && !result.ok) {
      setErrors({ isiUlasan: result.error })
    }
  }

  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose?.()
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[60] bg-[#1f1a17]/50 backdrop-blur-[1px] transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Viewport className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4">
          <Dialog.Popup
            aria-labelledby="tambah-ulasan-title"
            data-scroll-lock="modal"
            className="ulasan-dialog flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[20px] bg-card shadow-[0_-8px_32px_rgba(31,26,23,0.25)] outline-none transition-[transform,opacity] duration-200 data-[ending-style]:translate-y-3 data-[ending-style]:opacity-0 data-[starting-style]:translate-y-3 data-[starting-style]:opacity-0 sm:max-w-[560px] sm:rounded-[20px] sm:p-7 sm:shadow-[0_24px_64px_rgba(31,26,23,0.35)]"
          >
            <div className="flex justify-center pt-2.5 pb-0.5 sm:hidden">
              <span aria-hidden="true" className="h-1 w-10 rounded-full bg-[#cfc8c0]" />
            </div>

            <div className="flex shrink-0 items-start justify-between gap-3 pt-1.5 pr-2 pl-5 sm:p-0">
              <div className="flex flex-col gap-0.5 pt-1.5 sm:pt-0">
                <Dialog.Title
                  id="tambah-ulasan-title"
                  className="font-brand text-xl leading-7 font-extrabold text-foreground sm:text-[22px] sm:leading-[30px]"
                >
                  Tambah ulasan
                </Dialog.Title>
                <p className="text-sm text-muted-foreground">
                  Sentimen dianalisis otomatis oleh AI.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:-mt-2 sm:-mr-2.5"
              >
                <X aria-hidden="true" className="size-5 stroke-[2.2]" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="flex flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-5 pt-3.5 pb-1 sm:gap-5 sm:overflow-visible sm:px-0 sm:pt-5 sm:pb-0">
                <div className="flex flex-col gap-2">
                  <span id="lbl-platform" className="text-sm font-semibold text-foreground">
                    Platform
                  </span>
                  <div
                    role="radiogroup"
                    aria-labelledby="lbl-platform"
                    className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-1 sm:rounded-[14px] sm:bg-secondary sm:p-1"
                  >
                    {REVIEW_SOURCES.map(({ value, label }) => {
                      const active = sumber === value
                      return (
                        <button
                          key={value}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setSumber(value)}
                          className={cn(
                            'h-11 cursor-pointer rounded-xl text-[14.5px] font-semibold whitespace-nowrap transition-colors sm:rounded-[10px] sm:border-0',
                            active
                              ? 'border border-primary bg-primary text-primary-foreground'
                              : 'border border-input bg-card text-foreground hover:bg-secondary/60 sm:bg-transparent sm:text-secondary-foreground sm:hover:bg-transparent sm:hover:text-foreground',
                          )}
                        >
                          {label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="ulasan-tanggal" className="text-sm font-semibold text-foreground">
                    Tanggal ulasan
                  </label>
                  <div className="relative">
                    <div
                      aria-hidden="true"
                      className={cn(
                        'pointer-events-none flex h-12 w-full items-center justify-between rounded-xl border bg-card px-3.5 text-base text-foreground',
                        errors.tanggal ? 'border-[var(--ulasan-danger)] border-2' : 'border-input',
                      )}
                    >
                      <span className="truncate">
                        {tanggal ? formatFullDate(tanggal) : 'Pilih tanggal'}
                      </span>
                      <CalendarDays className="size-5 shrink-0 stroke-[2] text-muted-foreground" />
                    </div>
                    <Input
                      id="ulasan-tanggal"
                      type="date"
                      value={tanggal}
                      aria-invalid={Boolean(errors.tanggal)}
                      onChange={(event) => {
                        setTanggal(event.currentTarget.value)
                        setErrors((prev) => ({ ...prev, tanggal: undefined }))
                      }}
                      className="absolute inset-0 h-12 w-full cursor-pointer opacity-0"
                    />
                  </div>
                  {errors.tanggal && (
                    <p role="alert" className="text-sm font-medium text-[var(--ulasan-danger)]">
                      {errors.tanggal}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="ulasan-isi" className="text-sm font-semibold text-foreground">
                    Isi ulasan
                  </label>
                  <Textarea
                    id="ulasan-isi"
                    rows={4}
                    maxLength={2000}
                    value={isiUlasan}
                    aria-invalid={Boolean(errors.isiUlasan)}
                    onChange={(event) => {
                      setIsiUlasan(event.currentTarget.value)
                      setErrors((prev) => ({ ...prev, isiUlasan: undefined }))
                    }}
                    placeholder="Salin teks ulasan dari platform…"
                    className={cn(
                      'field-sizing-fixed h-28 w-full resize-none rounded-xl border bg-card px-3.5 py-3 text-base leading-relaxed text-foreground shadow-none placeholder:text-[var(--ulasan-placeholder)] focus-visible:border-ring focus-visible:ring-0 sm:h-36 md:text-base',
                      errors.isiUlasan ? 'border-2 border-[var(--ulasan-danger)]' : 'border-input',
                    )}
                  />
                  <div className="flex items-center justify-between gap-3 text-[13px] sm:text-[13.5px]">
                    {errors.isiUlasan ? (
                      <span role="alert" className="font-medium text-[var(--ulasan-danger)]">
                        {errors.isiUlasan}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">Minimal 5 karakter</span>
                    )}
                    <span className="shrink-0 text-muted-foreground tabular-nums">
                      {isiUlasan.length}/2000
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-2.5 flex shrink-0 gap-3 border-t border-[var(--ulasan-divider)] px-5 pt-3 pb-7 sm:mt-6 sm:justify-end sm:border-0 sm:p-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-[52px] flex-1 cursor-pointer rounded-[14px] border border-input bg-card px-6 text-base font-semibold text-foreground transition-colors hover:bg-secondary/60 sm:flex-none"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  aria-disabled={!canSubmit}
                  disabled={!canSubmit}
                  className={cn(
                    'h-[52px] flex-[2] rounded-[14px] px-7 text-base font-semibold transition-colors sm:flex-none',
                    canSubmit
                      ? 'cursor-pointer bg-primary text-primary-foreground hover:bg-primary/90'
                      : 'cursor-not-allowed bg-secondary text-muted-foreground',
                  )}
                >
                  {isSubmitting ? 'Menyimpan…' : 'Simpan ulasan'}
                </button>
              </div>
            </form>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export default AddReviewModal
