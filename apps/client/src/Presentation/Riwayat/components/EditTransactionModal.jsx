import { useMemo, useState } from 'react'
import { Minus, Plus, Trash2, X } from 'lucide-react'
import DropdownSelect from '@/components/common/DropdownSelect'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useMenus } from '@/hooks/useMenus'
import { cn } from '@/lib/utils'
import { normalizeChannel } from '@/utils/channels'
import { formatRupiah } from '@/utils/formatRupiah'
import { formatMoneyInput, parseMoneyInput } from '../utils/moneyInput'
import RiwayatChannelSegments from './RiwayatChannelSegments'
import RiwayatDateSelect from './RiwayatDateSelect'
import RiwayatDialog from './RiwayatDialog'

function EditTransactionModal({
  transaction,
  onClose,
  onSaveIncome,
  onSaveExpense,
  onRequestDelete,
}) {
  const { activeMenus } = useMenus()
  const menuOptions = useMemo(
    () =>
      activeMenus.map((menu) => ({
        value: menu.id,
        label: `${menu.name} (${formatRupiah(menu.price)})`,
      })),
    [activeMenus],
  )

  const isIncome = transaction?.tipe === 'pemasukan'

  const [tanggal, setTanggal] = useState(transaction?.tanggal ?? '')
  const [sumberPesanan, setSumberPesanan] = useState(() =>
    normalizeChannel(transaction?.sumberPesanan),
  )
  const [kategori, setKategori] = useState(() =>
    normalizeChannel(transaction?.kategori),
  )
  const [notaItems, setNotaItems] = useState(() =>
    isIncome
      ? (transaction?.items ?? []).map((item) => ({
          ...item,
          originalQuantity: item.originalQuantity ?? item.jumlah,
        }))
      : [],
  )
  const [showMenuPicker, setShowMenuPicker] = useState(false)
  const [pickedMenuId, setPickedMenuId] = useState('')
  const selectedMenuId = pickedMenuId || activeMenus[0]?.id || ''

  const [namaItem, setNamaItem] = useState(transaction?.namaItem ?? '')
  const [nominal, setNominal] = useState(
    !isIncome && transaction?.totalHarga !== undefined
      ? formatMoneyInput(transaction.totalHarga)
      : '',
  )
  const [keterangan, setKeterangan] = useState(transaction?.keterangan ?? '')
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!transaction) return null

  const totalNota = notaItems.reduce(
    (sum, item) => sum + item.jumlah * item.hargaSatuan,
    0,
  )
  const originalTotal = (transaction.items ?? []).reduce(
    (sum, item) =>
      sum +
      item.jumlah *
        (item.hargaSatuan ??
          (item.jumlah ? item.totalHarga / item.jumlah : item.totalHarga)),
    0,
  )
  const totalChanged = totalNota !== originalTotal

  const handleUpdateQty = (index, delta) => {
    setNotaItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item
        return { ...item, jumlah: Math.max(1, item.jumlah + delta) }
      }),
    )
  }

  const handleRemoveNotaItem = (index) => {
    if (notaItems.length <= 1) return
    setNotaItems((prev) => prev.filter((_, idx) => idx !== index))
  }

  const handleAddMenuToNota = () => {
    const menu = activeMenus.find((m) => m.id === selectedMenuId)
    if (!menu) return

    setNotaItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.isNew && item.menuId === menu.id,
      )
      if (existingIndex >= 0) {
        return prev.map((item, idx) =>
          idx === existingIndex ? { ...item, jumlah: item.jumlah + 1 } : item,
        )
      }
      return [
        ...prev,
        {
          id: `new-${Date.now()}`,
          isNew: true,
          menuId: menu.id,
          namaItem: menu.name,
          jumlah: 1,
          originalQuantity: 0,
          hargaSatuan: menu.price,
        },
      ]
    })
    setShowMenuPicker(false)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors = {}
    if (!tanggal) {
      nextErrors.tanggal = 'Tanggal wajib diisi.'
    }

    if (isIncome) {
      if (notaItems.length === 0) {
        nextErrors.items = 'Minimal 1 item per nota.'
      }
      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors)
        return
      }

      setIsSubmitting(true)
      await onSaveIncome?.(transaction.transaksiId, {
        tanggal,
        sumberPesanan,
        items: notaItems,
      })
      setIsSubmitting(false)
      return
    }

    if (!namaItem.trim()) {
      nextErrors.namaItem = 'Nama item wajib diisi.'
    }
    const parsedNominal = parseMoneyInput(nominal)
    if (!nominal || !Number.isFinite(parsedNominal) || parsedNominal < 1) {
      nextErrors.nominal = 'Nominal minimal Rp1.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setIsSubmitting(true)
    await onSaveExpense?.(transaction.id, {
      tanggal,
      namaItem: namaItem.trim(),
      kategori,
      totalHarga: Math.round(parsedNominal),
      keterangan: keterangan.trim(),
    })
    setIsSubmitting(false)
  }

  return (
    <RiwayatDialog
      labelledBy="edit-tx-title"
      onClose={onClose}
      className="sm:max-w-[520px]"
    >
      <div className="flex justify-center pt-2.5 pb-0.5 sm:hidden">
        <span aria-hidden="true" className="h-1 w-10 rounded-full bg-[#c9c2bb]" />
      </div>

      <div className="flex shrink-0 items-center justify-between gap-3 pt-1 pr-2 pb-2 pl-5 sm:px-6 sm:pt-5 sm:pb-3">
        <h2
          id="edit-tx-title"
          className="font-brand text-xl leading-7 font-extrabold text-foreground"
        >
          {isIncome ? 'Ubah nota' : 'Ubah pengeluaran'}
        </h2>

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <X aria-hidden="true" className="size-[22px] stroke-[2.2]" />
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-5 pt-1 pb-4 sm:px-6">
          <div>
            <RiwayatDateSelect
              id="edit-tx-date"
              value={tanggal}
              onChange={(value) => {
                setTanggal(value)
                setErrors((prev) => ({ ...prev, tanggal: undefined }))
              }}
            />
            {errors.tanggal && (
              <p role="alert" className="mt-1 text-sm font-medium text-[var(--riwayat-danger)]">
                {errors.tanggal}
              </p>
            )}
          </div>

          {isIncome ? (
            <>
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold text-foreground">
                  Sumber pesanan
                </span>
                <RiwayatChannelSegments
                  value={sumberPesanan}
                  onChange={setSumberPesanan}
                  label="Sumber pesanan"
                />
              </div>

              <div className="flex flex-col gap-2">
                {notaItems.map((item, index) => {
                  const isEdited = !item.isNew && item.jumlah !== item.originalQuantity
                  const tagText = item.isNew
                    ? 'Baru'
                    : isEdited
                      ? `Diubah · semula ${item.originalQuantity}`
                      : ''
                  return (
                    <div
                      key={item.id || `${item.namaItem}-${index}`}
                      className={cn(
                        'flex flex-col gap-2.5 rounded-[14px] border px-3.5 py-3',
                        item.isNew
                          ? 'border-[var(--riwayat-new-bd)] bg-[var(--riwayat-new-bg)]'
                          : isEdited
                            ? 'border-[var(--riwayat-edited-bd)] bg-[var(--riwayat-edited-bg)]'
                            : 'border-border bg-card',
                      )}
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate text-[15px] font-semibold text-foreground">
                            {item.namaItem}
                          </span>
                          <span className="text-[13px] text-muted-foreground tabular-nums">
                            @ {formatRupiah(item.hargaSatuan)}
                          </span>
                        </div>
                        <span className="shrink-0 text-[15px] font-bold text-foreground tabular-nums">
                          {formatRupiah(item.jumlah * item.hargaSatuan)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <div
                          role="group"
                          aria-label={`${item.namaItem}, jumlah ${item.jumlah}`}
                          className="flex h-11 items-center gap-1 rounded-xl bg-accent px-1"
                        >
                          <button
                            type="button"
                            onClick={() => handleUpdateQty(index, -1)}
                            disabled={item.jumlah <= 1}
                            aria-label={`Kurangi ${item.namaItem}`}
                            className="grid size-9 cursor-pointer place-items-center rounded-full border border-input bg-card text-foreground transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Minus aria-hidden="true" className="size-4 stroke-[2.4]" />
                          </button>
                          <span className="min-w-7 text-center text-base font-bold text-foreground tabular-nums">
                            {item.jumlah}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleUpdateQty(index, 1)}
                            aria-label={`Tambah ${item.namaItem}`}
                            className="grid size-9 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
                          >
                            <Plus aria-hidden="true" className="size-4 stroke-[2.4]" />
                          </button>
                        </div>

                        <span
                          className={cn(
                            'min-w-0 flex-1 truncate text-[12.5px] font-bold',
                            item.isNew
                              ? 'text-[var(--riwayat-new-fg)]'
                              : 'text-[var(--riwayat-edited-fg)]',
                          )}
                        >
                          {tagText}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleRemoveNotaItem(index)}
                          disabled={notaItems.length <= 1}
                          aria-label={`Hapus ${item.namaItem} dari nota`}
                          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-[var(--riwayat-out-soft)] hover:text-[var(--riwayat-danger)] disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <Trash2 aria-hidden="true" className="size-[18px] stroke-[2.2]" />
                        </button>
                      </div>
                    </div>
                  )
                })}

                {notaItems.length <= 1 && (
                  <p className="text-[13px] text-muted-foreground">
                    Minimal 1 item per nota.
                  </p>
                )}

                {errors.items && (
                  <p role="alert" className="text-sm font-medium text-[var(--riwayat-danger)]">
                    {errors.items}
                  </p>
                )}

                {menuOptions.length > 0 &&
                  (showMenuPicker ? (
                    <div className="flex items-center gap-2 rounded-xl border border-dashed border-input bg-card p-2.5">
                      <DropdownSelect
                        value={selectedMenuId}
                        onChange={setPickedMenuId}
                        options={menuOptions}
                        ariaLabel="Pilih menu"
                        align="start"
                        className="h-11 min-w-0 flex-1 rounded-xl border-input bg-card text-sm shadow-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddMenuToNota}
                        className="h-11 shrink-0 cursor-pointer rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                      >
                        Tambah
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowMenuPicker(true)}
                      className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-input bg-card text-[15px] font-semibold text-primary transition-colors hover:bg-accent/50"
                    >
                      <Plus aria-hidden="true" className="size-4 stroke-[2.6]" />
                      <span>Tambah menu</span>
                    </button>
                  ))}
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold text-foreground">
                  Kanal
                </span>
                <RiwayatChannelSegments
                  value={kategori}
                  onChange={setKategori}
                  label="Kanal"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-expense-item" className="text-sm font-semibold text-foreground">
                  Nama item
                </label>
                <Input
                  id="edit-expense-item"
                  type="text"
                  value={namaItem}
                  maxLength={150}
                  aria-invalid={Boolean(errors.namaItem)}
                  onChange={(event) => {
                    setNamaItem(event.currentTarget.value)
                    setErrors((prev) => ({ ...prev, namaItem: undefined }))
                  }}
                  placeholder="Contoh: Ayam 2 kilo"
                  className="h-12 rounded-xl border-input bg-card px-3.5 text-base text-foreground shadow-none focus-visible:border-ring focus-visible:ring-0 md:text-base"
                />
                {errors.namaItem && (
                  <p role="alert" className="text-sm font-medium text-[var(--riwayat-danger)]">
                    {errors.namaItem}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-expense-price" className="text-sm font-semibold text-foreground">
                  Nominal
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-base font-medium text-muted-foreground">
                    Rp
                  </span>
                  <Input
                    id="edit-expense-price"
                    type="text"
                    inputMode="numeric"
                    value={nominal}
                    aria-invalid={Boolean(errors.nominal)}
                    onChange={(event) => {
                      setNominal(formatMoneyInput(event.currentTarget.value))
                      setErrors((prev) => ({ ...prev, nominal: undefined }))
                    }}
                    placeholder="50.000"
                    className="h-12 rounded-xl border-input bg-card pr-3.5 pl-11 text-base text-foreground tabular-nums shadow-none focus-visible:border-ring focus-visible:ring-0 md:text-base"
                  />
                </div>
                {errors.nominal && (
                  <p role="alert" className="text-sm font-medium text-[var(--riwayat-danger)]">
                    {errors.nominal}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-expense-note" className="text-sm font-semibold text-foreground">
                  Keterangan
                </label>
                <Textarea
                  id="edit-expense-note"
                  rows={3}
                  value={keterangan}
                  onChange={(event) => setKeterangan(event.currentTarget.value)}
                  placeholder="Catatan tambahan…"
                  className="field-sizing-fixed h-24 resize-none rounded-xl border-input bg-card px-3.5 py-2.5 text-base text-foreground shadow-none focus-visible:border-ring focus-visible:ring-0 md:text-base"
                />
              </div>
            </>
          )}
        </div>

        <div className="flex shrink-0 flex-col gap-1 border-t border-border bg-card px-5 pt-3 pb-5 sm:px-6">
          {isIncome && (
            <div className="flex items-baseline justify-between gap-3 pb-2">
              <span className="text-sm text-muted-foreground">Total</span>
              <span className="flex items-baseline gap-2 tabular-nums">
                {totalChanged && (
                  <span className="text-sm text-muted-foreground line-through">
                    {formatRupiah(originalTotal)}
                  </span>
                )}
                <span className="font-brand text-[22px] leading-7 font-extrabold text-foreground">
                  {formatRupiah(totalNota)}
                </span>
              </span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="h-[52px] cursor-pointer rounded-[14px] bg-primary text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Menyimpan…' : 'Simpan perubahan'}
          </button>

          <button
            type="button"
            onClick={() => onRequestDelete?.(transaction)}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-transparent text-[15px] font-semibold text-[var(--riwayat-danger)] transition-colors hover:bg-[var(--riwayat-out-soft)]"
          >
            <Trash2 aria-hidden="true" className="size-[18px] stroke-[2.2]" />
            <span>{isIncome ? 'Hapus nota' : 'Hapus pengeluaran'}</span>
          </button>
        </div>
      </form>
    </RiwayatDialog>
  )
}

export default EditTransactionModal
