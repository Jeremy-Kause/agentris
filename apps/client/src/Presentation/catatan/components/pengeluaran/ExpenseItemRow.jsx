import { CircleAlert, Trash2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { formatPriceInput } from '../../utils/expensePrice'

function ExpenseItemRow({
  rowId,
  index,
  item,
  harga,
  errors = {},
  canRemove,
  onItemChange,
  onHargaChange,
  onItemBlur,
  onHargaBlur,
  onRemove,
}) {
  const itemId = `expense-item-${rowId}`
  const priceId = `expense-harga-${rowId}`
  const itemErrorId = `${itemId}-error`
  const priceErrorId = `${priceId}-error`

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 rounded-2xl border border-border bg-card p-3 sm:grid-cols-[minmax(0,1fr)_200px_44px] sm:gap-3 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0">
      <div className="col-span-2 min-w-0 sm:col-span-1">
        <Input
          id={itemId}
          type="text"
          value={item}
          onChange={(event) => onItemChange?.(event.currentTarget.value)}
          onBlur={onItemBlur}
          placeholder="Contoh: Ayam 2 kg"
          aria-label={`Item ${index + 1}`}
          aria-invalid={Boolean(errors.item)}
          aria-describedby={errors.item ? itemErrorId : undefined}
          className={cn(
            'h-12 rounded-xl bg-card px-3.5 text-base',
            errors.item
              ? 'border-2 border-[var(--catatan-danger)] focus-visible:border-[var(--catatan-danger)]'
              : 'border-input',
          )}
        />
        {errors.item && (
          <p
            id={itemErrorId}
            role="alert"
            className="mt-1.5 flex items-center gap-1.5 text-[13.5px] font-semibold text-[var(--catatan-danger)]"
          >
            <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
            <span>{errors.item}</span>
          </p>
        )}
      </div>

      <div className="min-w-0">
        <div className="relative">
          <span className="pointer-events-none absolute top-0 left-3.5 flex h-12 items-center text-base font-semibold text-muted-foreground">
            Rp
          </span>
          <Input
            id={priceId}
            type="text"
            inputMode="numeric"
            value={formatPriceInput(harga)}
            onChange={(event) => onHargaChange?.(event.currentTarget.value)}
            onBlur={onHargaBlur}
            placeholder="0"
            aria-label={`Harga item ${index + 1}`}
            aria-invalid={Boolean(errors.harga)}
            aria-describedby={errors.harga ? priceErrorId : undefined}
            className={cn(
              'h-12 rounded-xl bg-card pr-3.5 pl-11 text-base font-semibold tabular-nums',
              errors.harga
                ? 'border-2 border-[var(--catatan-danger)] focus-visible:border-[var(--catatan-danger)]'
                : 'border-input',
            )}
          />
        </div>
        {errors.harga && (
          <p
            id={priceErrorId}
            role="alert"
            className="mt-1.5 flex items-center gap-1.5 text-[13.5px] font-semibold text-[var(--catatan-danger)]"
          >
            <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
            <span>{errors.harga}</span>
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={onRemove}
        disabled={!canRemove}
        aria-label={`Hapus baris ${index + 1}`}
        className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-xl border border-input bg-card text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 sm:h-12 sm:w-11"
      >
        <Trash2 aria-hidden="true" className="size-[18px]" />
      </button>
    </div>
  )
}

export default ExpenseItemRow
