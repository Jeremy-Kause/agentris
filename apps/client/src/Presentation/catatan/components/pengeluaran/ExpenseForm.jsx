import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useExpenseForm } from '@/Presentation/catatan/hooks/useExpenseForm'
import { formatRupiah } from '@/utils/formatRupiah'
import { normalizePriceInput } from '../../utils/expensePrice'
import { getExpenseRowErrors } from '../../utils/expenseValidation'
import ExpenseFormFooter from './ExpenseFormFooter'
import ExpenseFormHeader from './ExpenseFormHeader'
import ExpenseItemRow from './ExpenseItemRow'
import ExpenseSummaryPanel from './ExpenseSummaryPanel'

function ExpenseForm({
  onSubmit,
  onInteract,
  onNotice,
  tanggal: controlledDate,
  onTanggalChange,
}) {
  const {
    tanggal,
    setTanggal,
    kategori,
    setKategori,
    rows,
    filledItemCount,
    totalBelanja,
    hasAnyItemInput,
    addRow,
    updateRow,
    removeRow,
    selectQuickItem,
    clearItems,
    restoreRows,
    resetForm,
    validateAndBuildPayload,
  } = useExpenseForm({ tanggal: controlledDate, onTanggalChange })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [touchedFields, setTouchedFields] = useState({})
  const [submitValidation, setSubmitValidation] = useState(null)
  const [dateTouched, setDateTouched] = useState(false)

  const dateError = !tanggal
    ? submitValidation?.dateError || (dateTouched ? 'Pilih tanggal pengeluaran' : '')
    : ''
  const validationMessage =
    submitValidation?.dateError && tanggal
      ? Object.keys(submitValidation.errors ?? {}).length > 0
        ? 'Periksa kolom yang ditandai'
        : ''
      : submitValidation?.summary

  const markFieldTouched = (rowId, field) => {
    onInteract?.()
    setTouchedFields((prev) => ({
      ...prev,
      [rowId]: { ...prev[rowId], [field]: true },
    }))
  }

  const visibleErrorsFor = (row) => {
    const rowErrors = getExpenseRowErrors(row)
    const wasSubmitted = Boolean(submitValidation)
    const touched = touchedFields[row.id] ?? {}
    const isBlankRow = !row.item.trim() && !String(row.harga).trim()

    return {
      item:
        (wasSubmitted || touched.item) &&
        (rowErrors.item || (isBlankRow && touched.item ? 'Isi nama barang' : '')),
      harga:
        (wasSubmitted || touched.harga) &&
        (rowErrors.harga || (isBlankRow && touched.harga ? 'Isi harga' : '')),
    }
  }

  const handleFieldChange = (rowId, field, value) => {
    onInteract?.()
    setSubmitValidation(null)
    updateRow(rowId, field, value)
  }

  const handleFormSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    const result = validateAndBuildPayload()
    if (!result.ok) {
      setSubmitValidation(result)
      setTouchedFields((prev) => ({
        ...prev,
        ...Object.fromEntries(
          rows.map((row) => [row.id, { ...prev[row.id], item: true, harga: true }]),
        ),
      }))
      requestAnimationFrame(() => {
        const target =
          result.firstError?.field === 'date'
            ? (window.matchMedia('(max-width: 639px)').matches
                ? document.getElementById('expense-date-compact')
                : null) || document.getElementById('expense-date')
            : result.firstError
              ? document.getElementById(
                  `expense-${result.firstError.field}-${result.firstError.rowId}`,
                )
              : null
        target?.focus()
      })
      return
    }

    setIsSubmitting(true)
    const snapshot = { rows, kategori, tanggal }

    try {
      const saved = await onSubmit?.(result.data)
      if (saved?.ok) {
        resetForm()
        setTouchedFields({})
        setSubmitValidation(null)
        onNotice?.({
          type: 'success',
          message: `Pengeluaran ${formatRupiah(saved.totalBelanja)} tersimpan`,
          actions: [
            ...(saved.undo
              ? [
                  {
                    label: 'Urungkan',
                    onClick: async () => {
                      const undoResult = await saved.undo()
                      if (undoResult?.ok !== false) {
                        restoreRows(snapshot.rows)
                        setKategori(snapshot.kategori)
                        setTanggal(snapshot.tanggal)
                      }
                    },
                  },
                ]
              : []),
            { label: 'Lihat di Riwayat', to: '/riwayat' },
          ],
        })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClearItems = () => {
    onInteract?.()
    const previousRows = clearItems()
    setTouchedFields({})
    setSubmitValidation(null)
    onNotice?.({
      type: 'success',
      message: 'Pengeluaran dikosongkan',
      actions: [
        {
          label: 'Urungkan',
          onClick: () => restoreRows(previousRows),
        },
      ],
    })
  }

  return (
    <form
      onSubmit={handleFormSubmit}
      noValidate
      className="grid min-h-0 flex-1 grid-cols-1 gap-6 lg:max-h-full lg:grid-cols-3 lg:items-start"
    >
      <section
        aria-label="Daftar belanja"
        className="flex min-h-0 flex-col gap-3 rounded-2xl border border-border bg-card p-6 max-sm:border-0 max-sm:bg-transparent max-sm:p-0 sm:gap-5 lg:col-span-2 lg:max-h-full"
      >
        <ExpenseFormHeader
          tanggal={tanggal}
          onTanggalChange={(value) => {
            onInteract?.()
            setSubmitValidation(null)
            setTanggal(value)
          }}
          dateError={dateError}
          dateClassName="hidden sm:block"
          onDateBlur={() => {
            onInteract?.()
            setDateTouched(true)
          }}
          kategori={kategori}
          onKategoriChange={(value) => {
            onInteract?.()
            setKategori(value)
          }}
          onSelectQuickItem={(value) => {
            onInteract?.()
            setSubmitValidation(null)
            selectQuickItem(value)
          }}
        />

        <div className="min-h-0 flex-1 space-y-3 pb-4 lg:overflow-y-auto lg:-mx-1 lg:p-1 lg:pr-2">
          <div className="hidden text-[13px] font-bold text-muted-foreground sm:grid sm:grid-cols-[minmax(0,1fr)_200px_44px] sm:gap-3">
            <span>Item</span>
            <span>Harga</span>
            <span aria-hidden="true" />
          </div>

          {rows.map((row, index) => (
            <ExpenseItemRow
              key={row.id}
              rowId={row.id}
              index={index}
              item={row.item}
              harga={row.harga}
              errors={visibleErrorsFor(row)}
              canRemove={rows.length > 1}
              onItemChange={(value) => handleFieldChange(row.id, 'item', value)}
              onHargaChange={(value) =>
                handleFieldChange(row.id, 'harga', normalizePriceInput(value))
              }
              onItemBlur={() => markFieldTouched(row.id, 'item')}
              onHargaBlur={() => markFieldTouched(row.id, 'harga')}
              onRemove={() => {
                onInteract?.()
                removeRow(row.id)
              }}
            />
          ))}

          <button
            type="button"
            onClick={() => {
              onInteract?.()
              addRow()
            }}
            className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-input bg-card text-[15px] font-semibold text-primary transition-colors hover:bg-secondary/60 sm:h-11 sm:w-auto sm:px-[18px]"
          >
            <Plus aria-hidden="true" className="size-4" />
            <span>Tambah item</span>
          </button>
        </div>

        <div className="fixed inset-x-0 bottom-24 z-30 md:bottom-0 lg:hidden">
          <ExpenseFormFooter
            filledItemCount={filledItemCount}
            totalBelanja={totalBelanja}
            isSubmitting={isSubmitting}
            validationMessage={validationMessage}
          />
        </div>
      </section>

      <ExpenseSummaryPanel
        itemCount={filledItemCount}
        tanggal={tanggal}
        kategori={kategori}
        totalBelanja={totalBelanja}
        hasAnyItemInput={hasAnyItemInput}
        isSubmitting={isSubmitting}
        validationMessage={validationMessage}
        onClear={handleClearItems}
      />
    </form>
  )
}

export default ExpenseForm
