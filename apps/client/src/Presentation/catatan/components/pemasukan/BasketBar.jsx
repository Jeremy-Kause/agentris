import { ChevronUp, ShoppingBag } from 'lucide-react'
import { formatRupiah } from '@/utils/formatRupiah'

function BasketBar({ totalItems, totalPrice, onOpen }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-haspopup="dialog"
      data-basket-bar
      className="fixed inset-x-4 bottom-24 z-30 flex h-14 cursor-pointer items-center gap-3 rounded-2xl bg-primary px-4 text-left text-primary-foreground shadow-[0_8px_20px_rgba(74,42,26,0.35)] animate-in fade-in slide-in-from-bottom-4 duration-200 sm:inset-x-6 md:bottom-6 lg:hidden"
    >
      <ShoppingBag aria-hidden="true" className="size-[22px] shrink-0" />
      <span className="min-w-0 flex-1 leading-tight tabular-nums">
        <span className="block text-xs font-medium opacity-90">
          Pesanan · {totalItems} item
        </span>
        <span className="block truncate text-[17px] font-bold">
          {formatRupiah(totalPrice)}
        </span>
      </span>
      <span className="text-[15px] font-semibold">Lihat</span>
      <ChevronUp aria-hidden="true" className="size-[18px] shrink-0" />
    </button>
  )
}

export default BasketBar
