import { useMemo, useRef, useState } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { Switch } from '@base-ui/react/switch'
import { Trash2, X } from 'lucide-react'
import FormField from '@/components/auth/FormField'
import TextInput from '@/components/auth/TextInput'
import DropdownSelect from '@/components/common/DropdownSelect'
import DeleteMenuDialog from '@/Presentation/Menus/components/DeleteMenuDialog'
import SheetDialog from '@/components/common/SheetDialog'
import { cn } from '@/lib/utils'

const OTHER_CATEGORY = '__lainnya__'
const onlyDigits = (value) => String(value ?? '').replace(/\D/g, '')

function formatPrice(value) {
  const digits = onlyDigits(value)
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

function MenuFormModal({
  menu = null,
  categories = [],
  pendingDelete = null,
  onClose,
  onSave,
  onRequestDelete,
  onCancelDelete,
  onDeactivateInstead,
  onConfirmDelete,
}) {
  const isEditing = Boolean(menu)
  const initialCategory = menu?.kategori ?? categories[0] ?? ''
  const startsAsOther =
    !initialCategory || !categories.includes(initialCategory)
  const initialChoice = startsAsOther ? OTHER_CATEGORY : initialCategory
  const initialCustomCategory = startsAsOther ? initialCategory : ''
  const initialPrice = menu?.price !== undefined ? formatPrice(menu.price) : ''
  const priceInputRef = useRef(null)

  const [name, setName] = useState(menu?.name ?? '')
  const [categoryChoice, setCategoryChoice] = useState(initialChoice)
  const [customCategory, setCustomCategory] = useState(initialCustomCategory)
  const [price, setPrice] = useState(initialPrice)
  const [aktif, setAktif] = useState(menu ? menu.aktif !== false : true)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false)

  const isOtherCategory = categoryChoice === OTHER_CATEGORY
  const kategori = isOtherCategory ? customCategory : categoryChoice
  const categoryOptions = useMemo(
    () => [
      ...categories.map((cat) => ({ label: cat, value: cat })),
      { label: 'Kategori baru', value: OTHER_CATEGORY },
    ],
    [categories],
  )

  const isDirty =
    name !== (menu?.name ?? '') ||
    categoryChoice !== initialChoice ||
    customCategory !== initialCustomCategory ||
    onlyDigits(price) !== onlyDigits(initialPrice) ||
    aktif !== (menu ? menu.aktif !== false : true)

  const clearError = (field) => {
    setErrors((previous) => ({ ...previous, [field]: undefined }))
    setFormError('')
  }

  const requestClose = () => {
    if (isSubmitting) return
    if (isDirty) {
      setShowDiscardConfirm(true)
      return
    }
    onClose?.()
  }

  const handlePriceChange = (event) => {
    const inputValue = event.target.value
    const cursor = event.target.selectionStart ?? inputValue.length
    const digitsBeforeCursor = onlyDigits(inputValue.slice(0, cursor)).length
    const nextPrice = formatPrice(inputValue)
    setPrice(nextPrice)
    clearError('price')

    window.requestAnimationFrame(() => {
      const input = priceInputRef.current
      if (!input) return

      let nextCursor = 0
      let digitCount = 0
      while (nextCursor < nextPrice.length && digitCount < digitsBeforeCursor) {
        if (/\d/.test(nextPrice[nextCursor])) digitCount += 1
        nextCursor += 1
      }
      input.setSelectionRange(nextCursor, nextCursor)
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors = {}
    if (!name.trim()) {
      nextErrors.name = 'Nama menu wajib diisi.'
    } else if (name.trim().length > 100) {
      nextErrors.name = 'Nama menu maksimal 100 karakter.'
    }

    if (!kategori.trim()) {
      nextErrors.kategori = 'Kategori wajib diisi.'
    } else if (kategori.trim().length > 50) {
      nextErrors.kategori = 'Kategori maksimal 50 karakter.'
    }

    const parsedPrice = Number(onlyDigits(price))
    if (price === '' || !Number.isSafeInteger(parsedPrice) || parsedPrice < 1) {
      nextErrors.price = 'Masukkan harga valid (minimal Rp1).'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      const firstInvalidId = {
        name: 'menu-name',
        kategori: 'menu-category',
        price: 'menu-price',
      }[Object.keys(nextErrors)[0]]
      window.requestAnimationFrame(() => {
        document.getElementById(firstInvalidId)?.focus()
      })
      return
    }

    setFormError('')
    setIsSubmitting(true)
    const result = await onSave?.({
      id: menu?.id,
      name: name.trim(),
      kategori: kategori.trim(),
      price: parsedPrice,
      aktif,
    })
    setIsSubmitting(false)

    if (result && !result.ok) {
      setFormError(result.error || 'Menu belum bisa disimpan. Coba lagi.')
    }
  }

  const controlClassName =
    'menu-form-control border-[var(--menu-control)] placeholder:text-[var(--menu-placeholder)] focus-visible:outline-none'

  return (
    <SheetDialog
      labelledBy="menu-modal-title"
      onClose={requestClose}
      className="menu-dialog menu-form-dialog max-w-xl border border-border sm:rounded-2xl"
    >
      <div className="flex shrink-0 items-center justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
        <div>
          <Dialog.Title
            id="menu-modal-title"
            className="font-brand text-xl font-bold text-foreground"
          >
            {isEditing ? 'Ubah menu' : 'Tambah menu'}
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            Atur menu yang tersedia di halaman Catat.
          </Dialog.Description>
        </div>

        <Dialog.Close
          type="button"
          aria-label="Tutup form menu"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </Dialog.Close>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6 sm:py-6">
          {formError && (
            <p
              role="alert"
              className="menu-form-error rounded-xl border px-4 py-3 text-sm font-medium"
            >
              {formError}
            </p>
          )}

          {isEditing && (
            <p className="text-xs text-muted-foreground">
              Kode menu: <span className="font-semibold text-foreground">{menu.id}</span>
            </p>
          )}

          <FormField id="menu-name" label="Nama menu" error={errors.name}>
            <TextInput
              id="menu-name"
              type="text"
              value={name}
              disabled={isSubmitting}
              onChange={(event) => {
                setName(event.target.value)
                clearError('name')
              }}
              placeholder="Contoh: Soto Ayam"
              maxLength={100}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'menu-name-error' : undefined}
              className={controlClassName}
              autoFocus
            />
          </FormField>

          <FormField
            id="menu-category"
            label="Kategori"
            error={errors.kategori}
          >
            <DropdownSelect
              value={categoryChoice}
              onChange={(value) => {
                setCategoryChoice(value)
                clearError('kategori')
              }}
              options={categoryOptions}
              ariaLabel="Pilih kategori menu"
              align="start"
              disabled={isSubmitting}
              className={cn('w-full', controlClassName)}
              triggerProps={{
                id: 'menu-category',
                'aria-invalid': Boolean(errors.kategori),
                'aria-describedby': errors.kategori
                  ? 'menu-category-error'
                  : undefined,
              }}
            />

            {isOtherCategory && (
              <div className="mt-2">
                <label
                  htmlFor="menu-category-custom"
                  className="mb-1.5 block text-sm font-medium text-foreground"
                >
                  Nama kategori baru
                </label>
                <TextInput
                  id="menu-category-custom"
                  type="text"
                  value={customCategory}
                  disabled={isSubmitting}
                  onChange={(event) => {
                    setCustomCategory(event.target.value)
                    clearError('kategori')
                  }}
                  placeholder="Contoh: Gorengan"
                  maxLength={50}
                  aria-invalid={Boolean(errors.kategori)}
                  aria-describedby={
                    errors.kategori ? 'menu-category-error' : undefined
                  }
                  className={controlClassName}
                />
              </div>
            )}
          </FormField>

          <FormField
            id="menu-price"
            label="Harga"
            error={errors.price}
            hint="Ketik angka saja. Titik ribuan ditambahkan otomatis."
          >
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-base font-semibold text-muted-foreground">
                Rp
              </span>
              <input
                ref={priceInputRef}
                id="menu-price"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={price}
                disabled={isSubmitting}
                onChange={handlePriceChange}
                placeholder="15.000"
                aria-invalid={Boolean(errors.price)}
                aria-describedby={
                  errors.price ? 'menu-price-error' : 'menu-price-hint'
                }
                className={cn(
                  'menu-form-control w-full rounded-xl border bg-card py-3 pr-4 pl-12 text-base font-semibold tabular-nums text-foreground placeholder:text-[var(--menu-placeholder)] focus-visible:outline-none aria-invalid:border-destructive',
                  'border-[var(--menu-control)]',
                )}
              />
            </div>
          </FormField>

          {isEditing && (
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-background/70 px-4 py-3.5">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Tersedia di halaman Catat
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {aktif
                    ? 'Menu bisa dipilih saat mencatat pemasukan.'
                    : 'Menu disembunyikan dari pilihan di Catat.'}
                </p>
              </div>
              <Switch.Root
                checked={aktif}
                disabled={isSubmitting}
                aria-label={`Ketersediaan ${menu.name}`}
                onCheckedChange={setAktif}
                className="touch-target relative inline-flex h-8 w-[52px] shrink-0 items-center rounded-full bg-[var(--menu-switch-off)] p-1 transition-colors data-checked:bg-[var(--menu-success)]"
              >
                <Switch.Thumb className="block h-6 w-6 rounded-full bg-white shadow-sm transition-transform data-checked:translate-x-5" />
              </Switch.Root>
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border px-5 py-4 sm:px-6">
          {isEditing ? (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => onRequestDelete?.(menu)}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-destructive transition-colors hover:bg-[var(--menu-danger-soft)] disabled:cursor-wait disabled:opacity-60"
            >
              <Trash2 aria-hidden="true" className="h-4 w-4" />
              Hapus menu
            </button>
          ) : (
            <span aria-hidden="true" />
          )}

          <div className="flex items-center gap-2.5">
            <Dialog.Close
              type="button"
              className="min-h-11 rounded-xl border border-[var(--menu-control)] bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
            >
              Batal
            </Dialog.Close>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-11 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-wait disabled:opacity-60"
            >
              {isSubmitting
                ? 'Menyimpan…'
                : isEditing
                  ? 'Simpan perubahan'
                  : 'Tambah menu'}
            </button>
          </div>
        </div>
      </form>

      {pendingDelete && (
        <DeleteMenuDialog
          menu={pendingDelete}
          onCancel={onCancelDelete}
          onDeactivateInstead={onDeactivateInstead}
          onConfirm={onConfirmDelete}
        />
      )}

      {showDiscardConfirm && (
        <SheetDialog
          labelledBy="menu-discard-title"
          variant="dialog"
          onClose={() => setShowDiscardConfirm(false)}
          className="menu-dialog"
        >
          <Dialog.Title
            id="menu-discard-title"
            className="font-brand text-lg font-bold text-foreground"
          >
            Buang perubahan?
          </Dialog.Title>
          <Dialog.Description className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Perubahan yang belum disimpan akan hilang.
          </Dialog.Description>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Dialog.Close
              type="button"
              className="min-h-11 rounded-xl border border-[var(--menu-control)] px-4 text-sm font-semibold text-foreground hover:bg-secondary"
            >
              Lanjut mengedit
            </Dialog.Close>
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 rounded-xl bg-destructive px-4 text-sm font-semibold text-destructive-foreground hover:bg-destructive/90"
            >
              Buang perubahan
            </button>
          </div>
        </SheetDialog>
      )}
    </SheetDialog>
  )
}

export default MenuFormModal
