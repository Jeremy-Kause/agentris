import { Minus, Plus, Trash2, TriangleAlert } from 'lucide-react'
import DropdownSelect from '@/components/common/DropdownSelect'
import { cn } from '@/lib/utils'
import { formatRupiah } from '@/utils/formatRupiah'

function DraftIncomeRow({
  index,
  line,
  options,
  menusReady,
  disabled,
  onSelectMenu,
  onQuantityChange,
  onRemove,
}) {
  const needsAttention =
    menusReady && !line.menu && Boolean(line.unknownName || line.menuId)
  const label = line.menu?.name ?? line.unknownName ?? `item ${index + 1}`

  return (
    <li
      className={cn(
        'space-y-2 rounded-xl border p-2.5',
        needsAttention
          ? 'border-[var(--chat-warn-border)] bg-[var(--chat-warn-soft)]'
          : 'border-border bg-card',
      )}
    >
      {needsAttention && (
        <p className="flex items-start gap-1.5 text-[13.5px] font-medium text-[var(--chat-warn)]">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            {line.unknownName
              ? `“${line.unknownName}” belum dikenali. Pilih menu yang sesuai atau hapus.`
              : 'Menu ini sudah tidak tersedia. Pilih menu lain atau hapus.'}
          </span>
        </p>
      )}

      <DropdownSelect
        value={line.menu ? line.menuId : null}
        onChange={onSelectMenu}
        options={options}
        ariaLabel={`Menu untuk ${label}`}
        placeholder={menusReady ? 'Pilih menu' : 'Memuat menu…'}
        align="start"
        disabled={disabled || !menusReady}
        className="h-11 w-full min-w-0 rounded-xl border-input bg-card"
      />

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1 rounded-xl bg-accent p-1">
          <button
            type="button"
            onClick={() => onQuantityChange(line.quantity - 1)}
            disabled={disabled || line.quantity <= 1}
            aria-label={`Kurangi jumlah ${label}`}
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-input bg-card text-foreground transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40 pointer-coarse:size-9"
          >
            <Minus aria-hidden="true" className="size-3.5" />
          </button>
          <span className="min-w-7 text-center text-[15px] font-bold tabular-nums text-foreground">
            {line.quantity}
          </span>
          <button
            type="button"
            onClick={() => onQuantityChange(line.quantity + 1)}
            disabled={disabled}
            aria-label={`Tambah jumlah ${label}`}
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40 pointer-coarse:size-9"
          >
            <Plus aria-hidden="true" className="size-3.5" />
          </button>
        </div>

        <span className="ml-auto truncate text-[15px] font-bold tabular-nums text-foreground">
          {line.menu ? formatRupiah(line.subtotal) : '–'}
        </span>

        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          aria-label={`Hapus ${label}`}
          className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl border border-input bg-card text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 pointer-coarse:size-11"
        >
          <Trash2 aria-hidden="true" className="size-4" />
        </button>
      </div>
    </li>
  )
}

export default DraftIncomeRow
