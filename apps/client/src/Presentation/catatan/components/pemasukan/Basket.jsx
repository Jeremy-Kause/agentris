import { useId } from 'react'
import { Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { formatRupiah } from '@/utils/formatRupiah'
import CatatanChannelSegments from '../CatatanChannelSegments'
import CatatanDateSelect from '../CatatanDateSelect'
import MenuBasket from './MenuBasket'

function Basket({
  items = [],
  totalItems = 0,
  totalPrice = 0,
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
  const isSheet = Boolean(onClose)

  return (
    <aside
      aria-label="Pesanan"
      className={cn(
        'flex h-full flex-col rounded-2xl border border-border bg-card p-[22px] short:overflow-y-auto',
        className,
      )}
    >
      <div className={cn('shrink-0', isSheet ? 'px-5 pt-2.5 pb-2' : 'pb-[18px]')}>
        {isSheet && (
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--catatan-handle)]" />
        )}
        <div className="flex items-center justify-between gap-2">
          <h2
            id={titleId}
            className="font-brand text-xl leading-7 font-extrabold text-foreground"
          >
            Pesanan
          </h2>

          <div className="flex items-center gap-1">
            {totalItems > 0 && onReset && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-[10px] px-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground lg:h-9"
              >
                <Trash2 aria-hidden="true" className="size-4" />
                <span>Kosongkan</span>
              </button>
            )}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="grid size-11 cursor-pointer place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <X aria-hidden="true" className="size-[22px]" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div
        className={cn(
          'flex min-h-0 flex-1 flex-col gap-[18px] overflow-y-auto overscroll-contain short:flex-none short:overflow-visible',
          isSheet ? 'px-5 pt-1 pb-4' : '-mx-1 px-1 pb-1',
        )}
      >
        {onTransactionDateChange && (
          <CatatanDateSelect
            id={`${generatedId}-transaction-date`}
            value={transactionDate}
            onChange={onTransactionDateChange}
            label="Tanggal"
            showLongDate={!isSheet}
            inlineShortDate={isSheet}
          />
        )}

        {onOrderSourceChange && (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">Sumber pesanan</p>
            <CatatanChannelSegments
              value={orderSource}
              onChange={onOrderSourceChange}
              label="Sumber pesanan"
            />
          </div>
        )}

        <div className="border-t border-border">
          {items.length === 0 ? (
            <p className="py-5 text-[15px] text-muted-foreground">
              Pilih menu dulu.
            </p>
          ) : (
            <div className="divide-y divide-[var(--catatan-divider)] border-b border-[var(--catatan-divider)]">
              {items.map((item) => (
                <MenuBasket
                  key={item.id}
                  name={item.name}
                  price={item.price}
                  quantity={item.quantity}
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex items-baseline justify-between gap-3">
          <span className="text-[15px] text-muted-foreground">
            Total · {totalItems} item
          </span>
          <span className="font-brand text-[26px] leading-8 font-extrabold tabular-nums text-foreground">
            {formatRupiah(totalPrice)}
          </span>
        </div>

        {!isSheet && (
          <Button
            type="button"
            disabled={totalItems === 0 || isSubmitting}
            onClick={onConfirm}
            className="h-[52px] w-full shrink-0 rounded-[14px] text-base font-semibold disabled:bg-[var(--catatan-disabled-bg)] disabled:text-[var(--catatan-disabled-fg)] disabled:opacity-100"
          >
            {isSubmitting ? 'Menyimpan...' : 'Simpan pesanan'}
          </Button>
        )}
      </div>

      {isSheet && (
        <div className="shrink-0 border-t border-border px-5 pt-3 pb-6">
          <Button
            type="button"
            disabled={totalItems === 0 || isSubmitting}
            onClick={onConfirm}
            className="h-[52px] w-full rounded-[14px] text-base font-semibold disabled:bg-[var(--catatan-disabled-bg)] disabled:text-[var(--catatan-disabled-fg)] disabled:opacity-100"
          >
            {isSubmitting ? 'Menyimpan...' : 'Simpan pesanan'}
          </Button>
        </div>
      )}
    </aside>
  )
}

export default Basket
