import { ArrowDownLeft, ArrowUpRight, ChevronRight } from 'lucide-react'
import { formatRupiah } from '@/utils/formatRupiah'
import { getHistoryChannel, getHistoryQuantity, getHistoryTime, summarizeHistoryItems } from '../utils/transactionHistory'

function TransactionHistoryRow({ item, onSelect }) {
  const isIncome = item.tipe === 'pemasukan'
  const Icon = isIncome ? ArrowDownLeft : ArrowUpRight
  const channel = getHistoryChannel(item)
  const amount = Math.abs(Number(item.totalHarga || 0))

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect?.(item)}
        className="group flex min-h-[68px] w-full items-center gap-3 border-b border-border bg-card px-4 py-3 text-left transition-colors hover:bg-background sm:px-5"
      >
        <span className={`grid size-10 shrink-0 place-items-center rounded-full ${isIncome ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-foreground sm:text-base">
            {summarizeHistoryItems(item)}
          </span>
          <span className="mt-0.5 block truncate text-xs text-muted-foreground sm:text-sm">
            {getHistoryTime(item)} · {channel || 'Umum'} · {getHistoryQuantity(item)} {isIncome ? 'porsi' : 'item'}
          </span>
        </span>
        <span className={`shrink-0 text-right text-sm font-extrabold tabular-nums sm:text-base ${isIncome ? 'text-emerald-700' : 'text-rose-700'}`}>
          {isIncome ? '+' : '−'}{formatRupiah(amount)}
        </span>
        <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
      </button>
    </li>
  )
}

export default TransactionHistoryRow
