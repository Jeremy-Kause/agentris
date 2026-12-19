import { Trash2 } from 'lucide-react'
import {
  formatPriceInput,
  normalizePriceInput,
} from '@/Presentation/catatan/utils/expensePrice'
import { cn } from '@/lib/utils'

function DraftExpenseRow({
  index,
  line,
  disabled,
  onItemChange,
  onHargaChange,
  onRemove,
}) {
  const label = line.item.trim() || `barang ${index + 1}`

  return (
    <li className="space-y-2 rounded-xl border border-border bg-card p-2.5">
      <input
        type="text"
        value={line.item}
        onChange={(event) => onItemChange?.(event.currentTarget.value)}
        placeholder="Nama barang"
        maxLength={150}
        disabled={disabled}
        aria-label={`Nama barang ${index + 1}`}
        aria-invalid={!line.validName}
        className={cn(
          'h-11 w-full rounded-xl border bg-card px-3 text-[15px] text-foreground disabled:opacity-60',
          !line.validName
            ? 'border-2 border-[var(--chat-danger)]'
            : 'border-input',
        )}
      />

      <div className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <span className="pointer-events-none absolute top-0 left-3 flex h-11 items-center text-[15px] font-semibold text-muted-foreground">
            Rp
          </span>
          <input
            type="text"
            inputMode="numeric"
            value={formatPriceInput(line.harga)}
            onChange={(event) =>
              onHargaChange?.(normalizePriceInput(event.currentTarget.value))
            }
            placeholder="0"
            disabled={disabled}
            aria-label={`Harga ${label}`}
            aria-invalid={!line.validHarga}
            className={cn(
              'h-11 w-full rounded-xl border bg-card pr-3 pl-10 text-[15px] font-semibold tabular-nums text-foreground disabled:opacity-60',
              !line.validHarga
                ? 'border-2 border-[var(--chat-danger)]'
                : 'border-input',
            )}
          />
        </div>

        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          aria-label={`Hapus ${label}`}
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl border border-input bg-card text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 aria-hidden="true" className="size-4" />
        </button>
      </div>
    </li>
  )
}

export default DraftExpenseRow
