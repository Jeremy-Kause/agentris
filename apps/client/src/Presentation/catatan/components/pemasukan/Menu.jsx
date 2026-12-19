import { Minus, Plus, UtensilsCrossed } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatRupiah } from '@/utils/formatRupiah'

function Menu({
  name,
  price = 0,
  image,
  showImage,
  quantity = 0,
  onAdd,
  onIncrease,
  onDecrease,
}) {
  const shouldShowImage = showImage ?? Boolean(image)
  const isSelected = quantity > 0

  return (
    <article
      className={cn(
        'flex w-full flex-col gap-2.5 overflow-hidden rounded-2xl border p-3 transition-colors sm:gap-3 sm:p-4',
        isSelected
          ? 'border-primary bg-[var(--catatan-selected)] ring-1 ring-primary'
          : 'border-border bg-card hover:border-input',
      )}
    >
      {shouldShowImage && (
        <div className="aspect-4/3 w-full overflow-hidden rounded-xl bg-background">
          {image ? (
            <img
              src={image}
              alt={name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground/50">
              <UtensilsCrossed aria-hidden="true" className="size-9" />
            </div>
          )}
        </div>
      )}

      <div className="flex min-h-[52px] flex-1 flex-col gap-0.5 sm:min-h-[52px]">
        <h3 className="line-clamp-2 text-[15px] leading-5 font-semibold text-foreground sm:text-base sm:leading-6">
          {name}
        </h3>
        <p className="text-[15px] leading-5 font-bold tabular-nums text-foreground sm:text-base sm:leading-6">
          {formatRupiah(price)}
        </p>
      </div>

      {isSelected ? (
        <div
          role="group"
          aria-label={`${name}, jumlah ${quantity}`}
          className="flex h-11 items-center justify-between rounded-xl bg-accent px-1"
        >
          <button
            type="button"
            aria-label={`Kurangi satu ${name}`}
            onClick={onDecrease}
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-input bg-card text-foreground transition-colors hover:bg-secondary"
          >
            <Minus aria-hidden="true" className="size-4" />
          </button>
          <output
            aria-live="polite"
            aria-label={`Jumlah ${name}`}
            className="min-w-8 text-center text-base font-bold tabular-nums text-foreground"
          >
            {quantity}
          </output>
          <button
            type="button"
            aria-label={`Tambah satu ${name}`}
            onClick={onIncrease}
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Plus aria-hidden="true" className="size-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={onAdd}
          aria-label={`Tambah ${name}`}
          className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-input bg-card text-[15px] font-semibold text-foreground transition-colors hover:bg-secondary/60"
        >
          <Plus aria-hidden="true" className="size-4" />
          <span>Tambah</span>
        </button>
      )}
    </article>
  )
}

export default Menu
