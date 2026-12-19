import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatRupiah } from '@/utils/formatRupiah'

function MenuBasket({ name, price = 0, quantity = 1, onDecrease, onIncrease }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3.5">
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-base font-semibold text-foreground sm:truncate">
          {name}
        </p>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {formatRupiah(price * quantity)}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={onDecrease}
          aria-label={`Kurangi ${name}`}
          className="size-11 rounded-xl border-border bg-card text-foreground"
        >
          <Minus aria-hidden="true" className="size-4" />
        </Button>

        <output
          aria-live="polite"
          aria-label={`Jumlah ${name}`}
          className="min-w-8 text-center text-base font-bold tabular-nums text-foreground"
        >
          {quantity}
        </output>

        <Button
          type="button"
          variant="secondary"
          size="icon"
          onClick={onIncrease}
          aria-label={`Tambah satu ${name}`}
          className="size-11 rounded-xl"
        >
          <Plus aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </div>
  )
}

export default MenuBasket
