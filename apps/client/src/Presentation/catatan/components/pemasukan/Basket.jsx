import { useId } from 'react'
import { ShoppingBag, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import CatatanChannelSegments from '../CatatanChannelSegments'
import CatatanDateSelect from '../CatatanDateSelect'
import { formatRupiah } from '@/utils/formatRupiah'
import MenuBasket from './MenuBasket'

function Basket({
  items = [],
  totalItems = 0,
  totalPrice = 0,
  onIncrease,
  onDecrease,
  orderSource,
  onOrderSourceChange,
  transactionDate,
  onTransactionDateChange,
  isSubmitting = false,
  onConfirm,
  onReset,
  onClose,
  titleId,
  className = '',
}) {
  const generatedId = useId()

  return (
    <aside
      className={cn(
        'flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-xs short:overflow-y-auto',
        className,
      )}
    >
      <div className="shrink-0 border-b border-border pb-3.5">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-border lg:hidden" />
        <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-5 w-5 text-foreground" />
          <h2 id={titleId} className="text-xl font-bold text-foreground">
            Pesanan
          </h2>
        </div>

        <div className="flex items-center gap-1">
          {totalItems > 0 && onReset && (
            <Button
              type="button"
              variant="ghost"
              onClick={onReset}
              className="h-10 px-2 text-sm font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive sm:px-3"
            >
              Kosongkan
            </Button>
          )}
          {onClose && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onClose}
              aria-label="Tutup pesanan"
              className="-my-2 -mr-2 size-11 rounded-full text-muted-foreground"
            >
              <X aria-hidden="true" className="size-5" />
            </Button>
          )}
        </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-1 short:flex-none short:overflow-visible">
        {items.length === 0 ? (
          <p className="px-2 py-8 text-center text-sm leading-relaxed text-muted-foreground">
            Pilih menu dari daftar untuk mulai menyusun pesanan.
          </p>
        ) : (
          <div className="divide-y divide-border">
            {items.map((item) => (
              <MenuBasket
                key={item.id}
                name={item.name}
                price={item.price}
                quantity={item.quantity}
                onDecrease={() => onDecrease?.(item.id)}
                onIncrease={() => onIncrease?.(item.id)}
              />
            ))}
          </div>
        )}
      </div>

      <div className="mt-auto shrink-0 space-y-3 border-t border-border pt-3.5 text-base">
        {onTransactionDateChange && (
          <CatatanDateSelect
              id={`${generatedId}-transaction-date`}
              value={transactionDate}
              onChange={onTransactionDateChange}
              label="Tanggal pesanan"
            />
        )}

        {onOrderSourceChange && (
          <div className="space-y-1.5">
            <p className="text-sm font-semibold text-foreground">Sumber pesanan</p>
            <CatatanChannelSegments
              value={orderSource}
              onChange={onOrderSourceChange}
              label="Pilih sumber pesanan"
            />
          </div>
        )}

        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-muted-foreground">
              Total · {totalItems} item
            </p>
            {totalItems === 0 && (
              <p className="mt-1 max-w-52 text-xs leading-relaxed text-muted-foreground">
                Tambahkan minimal satu menu agar pesanan bisa disimpan.
              </p>
            )}
          </div>
          <span className="text-xl font-bold text-foreground tabular-nums">
            {formatRupiah(totalPrice)}
          </span>
        </div>

        <Button
          type="button"
          disabled={totalItems === 0 || isSubmitting}
          onClick={onConfirm}
          className="mt-2 h-12 w-full rounded-xl text-base font-semibold"
        >
          {isSubmitting ? 'Menyimpan...' : 'Simpan pesanan'}
        </Button>
      </div>
    </aside>
  )
}

export default Basket
