import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 rounded-2xl border border-border bg-background/50 p-3 sm:grid-cols-[minmax(0,1fr)_220px_auto] sm:border-0 sm:bg-transparent sm:p-0">
      <div className="col-span-2 min-w-0 space-y-1.5 sm:col-span-1">
        <label htmlFor={itemId} className="text-sm font-semibold text-foreground">
          Nama barang <span className="text-muted-foreground">{index + 1}</span>
        </label>
        <Input
          id={itemId}
          type="text"
          value={item}
          onChange={(event) => onItemChange?.(event.currentTarget.value)}
          onBlur={onItemBlur}
          placeholder="Contoh: Ayam 2 kg"
          aria-invalid={Boolean(errors.item)}
          aria-describedby={errors.item ? itemErrorId : undefined}
          className="h-12 rounded-xl border-[#8F8780] bg-card px-3.5 text-base placeholder:text-[#7A6F66]"
        />
        {errors.item && (
          <p id={itemErrorId} role="alert" className="text-sm font-medium text-destructive">
            {errors.item}
          </p>
        )}
      </div>

      <div className="min-w-0 space-y-1.5">
        <label htmlFor={priceId} className="text-sm font-semibold text-foreground">
          Harga
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-base font-medium text-muted-foreground">
            Rp
          </span>
          <Input
            id={priceId}
            type="text"
            inputMode="numeric"
            value={formatPriceInput(harga)}
            onChange={(event) => onHargaChange?.(event.currentTarget.value)}
            onBlur={onHargaBlur}
            placeholder="74.000"
            aria-invalid={Boolean(errors.harga)}
            aria-describedby={errors.harga ? priceErrorId : undefined}
            className="h-12 rounded-xl border-[#8F8780] bg-card py-2.5 pr-3.5 pl-11 text-base tabular-nums placeholder:text-[#7A6F66]"
          />
        </div>
        {errors.harga && (
          <p id={priceErrorId} role="alert" className="text-sm font-medium text-destructive">
            {errors.harga}
          </p>
        )}
      </div>

      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={onRemove}
        disabled={!canRemove}
        aria-label={`Hapus baris ${index + 1}`}
        className="size-11 rounded-xl border-border text-muted-foreground hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
      >
        <Trash2 aria-hidden="true" className="size-4" />
      </Button>
    </div>
  )
}

export default ExpenseItemRow
