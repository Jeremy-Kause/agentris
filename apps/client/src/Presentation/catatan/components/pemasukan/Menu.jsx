import { Minus, Plus, UtensilsCrossed } from 'lucide-react'
import { Button } from '@/components/ui/button'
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
        'flex min-h-40 w-full flex-col overflow-hidden rounded-2xl border bg-card p-3.5 transition-colors sm:min-h-44 sm:p-4',
        isSelected
          ? 'border-primary bg-primary/5 px-2 py-3 ring-1 ring-primary/20 sm:p-4'
          : 'border-border hover:border-foreground/40',
      )}
    >
      {shouldShowImage && (
        <div className="mb-3 aspect-4/3 w-full overflow-hidden rounded-xl bg-background">
          {image ? (
            <img
              src={image}
              alt={name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground/50">
              <UtensilsCrossed className="h-9 w-9" />
            </div>
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col">
        <h3 className="line-clamp-2 text-base font-bold leading-snug text-foreground sm:text-lg">
          {name}
        </h3>
        <div className="mt-1 flex items-center justify-between gap-2">
          <p className="text-base font-bold tabular-nums text-foreground sm:text-lg">
            {formatRupiah(price)}
          </p>
        </div>
      </div>

      {isSelected ? (
        <div
          role="group"
          aria-label={`Jumlah ${name} di pesanan`}
          className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-secondary p-1"
        >
          <div className="flex w-full items-center justify-between gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={`Kurangi satu ${name}`}
              onClick={onDecrease}
              className="size-10 rounded-full border-border bg-card pointer-coarse:size-11 sm:size-11"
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
              aria-label={`Tambah satu ${name}`}
              onClick={onIncrease}
              className="size-10 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 pointer-coarse:size-11 sm:size-11"
            >
              <Plus aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          onClick={onAdd}
          aria-label={`Tambah ${name} ke pesanan`}
          className="mt-3 h-11 w-full justify-between rounded-xl border-input bg-card px-3 font-semibold"
        >
          <span>Tambah ke pesanan</span>
          <Plus aria-hidden="true" className="size-4" />
        </Button>
      )}
    </article>
  )
}

export default Menu
