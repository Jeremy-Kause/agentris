import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useExpenseForm } from '@/Presentation/catatan/hooks/useExpenseForm'
import { Button } from '@/components/ui/button'
import { getExpenseRowErrors } from '../../utils/expenseValidation'
import { normalizePriceInput } from '../../utils/expensePrice'
import ExpenseSummaryPanel from './ExpenseSummaryPanel'
import ExpenseFormFooter from './ExpenseFormFooter'
import ExpenseFormHeader from './ExpenseFormHeader'
import ExpenseItemRow from './ExpenseItemRow'

function ExpenseForm({ onSubmit, onInteract, onNotice, tanggal: controlledDate, onTanggalChange }) {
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
    ? submitValidation?.dateError || (dateTouched ? 'Pilih tanggal pengeluaran.' : '')
    : ''
  const validationMessage = submitValidation?.dateError && tanggal
    ? Object.keys(submitValidation.errors ?? {}).length > 0
      ? 'Periksa nama barang dan harga pada baris yang ditandai.'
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
        (rowErrors.item || (isBlankRow && touched.item ? 'Masukkan nama barang.' : '')),
      harga:
        (wasSubmitted || touched.harga) &&
        (rowErrors.harga ||
          (isBlankRow && touched.harga ? 'Masukkan harga.' : '')),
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
    try {
      const saved = await onSubmit?.(result.data)
      if (saved) {
        resetForm()
        setTouchedFields({})
        setSubmitValidation(null)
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
      message: 'Daftar pengeluaran dikosongkan.',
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
      className="grid h-full min-h-0 grid-cols-1 gap-4 lg:grid-cols-3"
    >
      <section className="flex min-h-0 flex-col rounded-2xl border border-border bg-card p-5 shadow-xs max-sm:border-0 max-sm:bg-transparent max-sm:p-0 max-sm:shadow-none sm:p-6 lg:col-span-2">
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

        <div className="min-h-0 flex-1 overflow-y-auto py-4 sm:pr-1">
          <div className="space-y-4 border-t border-border pt-4 max-sm:border-0 max-sm:pt-0">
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
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onInteract?.()
                addRow()
              }}
              className="h-11 w-full justify-center rounded-xl border-dashed border-input font-semibold text-foreground sm:w-auto sm:px-5"
            >
              <Plus aria-hidden="true" className="size-4" />
              Tambah item
            </Button>
          </div>
        </div>

        <div className="lg:hidden">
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
        onClear={handleClearItems}
      />
    </form>
  )
}

export default ExpenseForm
