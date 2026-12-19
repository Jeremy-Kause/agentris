import { formatRupiah } from '@/utils/formatRupiah'

function MenuBasket({ name, price = 0, quantity = 1 }) {
  return (
    <div className="flex min-h-16 items-center justify-between gap-3 py-3">
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="line-clamp-2 text-[15px] font-semibold text-foreground sm:truncate">
          {name}
        </p>
        <p className="text-[13.5px] tabular-nums text-muted-foreground">
          {quantity} × {formatRupiah(price)}
        </p>
      </div>

      <span className="shrink-0 text-[15px] font-bold tabular-nums text-foreground">
        {formatRupiah(price * quantity)}
      </span>
    </div>
  )
}

export default MenuBasket
