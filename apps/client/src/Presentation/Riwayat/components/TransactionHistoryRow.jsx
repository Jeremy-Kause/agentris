import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatRupiah } from '@/utils/formatRupiah'
import {
  getHistoryChannel,
  getHistoryQuantity,
  getHistoryTime,
  summarizeHistoryItems,
} from '../utils/transactionHistory'

function TransactionHistoryRow({ item, selected = false, onSelect }) {
  const isIncome = item.tipe === 'pemasukan'
  const Icon = isIncome ? ArrowDownLeft : ArrowUpRight
  const channel = getHistoryChannel(item) || 'Umum'
  const time = getHistoryTime(item)
  const qty = getHistoryQuantity(item)
  const amount = Math.abs(Number(item.totalHarga || 0))
  const desktopSub = isIncome ? `${qty} porsi · ${channel}` : `Belanja · ${channel}`
  const mobileSub = isIncome
    ? `${time} · ${channel} · ${qty} porsi`
    : `${time} · Belanja · ${channel}`

  return (
    <li>
      <button
        type="button"
        aria-pressed={selected}
        onClick={() => onSelect?.(item)}
        className={cn(
          'grid h-[68px] w-full cursor-pointer grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-3 border-b border-[var(--riwayat-divider)] px-4 text-left text-foreground transition-colors sm:grid-cols-[48px_40px_minmax(0,1fr)_auto] sm:gap-3.5 sm:px-5',
          selected
            ? 'bg-[var(--riwayat-selected)] shadow-[inset_3px_0_0_var(--primary)]'
            : 'bg-card hover:bg-[var(--riwayat-selected)]/60',
        )}
      >
        <span className="hidden text-sm text-muted-foreground tabular-nums sm:block">
          {time}
        </span>

        <span
          className={cn(
            'grid size-10 shrink-0 place-items-center rounded-full',
            isIncome
              ? 'bg-[var(--riwayat-in-soft)] text-[var(--riwayat-in)]'
              : 'bg-[var(--riwayat-out-soft)] text-[var(--riwayat-out)]',
          )}
        >
          <Icon aria-hidden="true" className="size-[18px] stroke-[2.4]" />
        </span>

        <span className="flex min-w-0 flex-col">
          <span className="truncate text-[15px] leading-[22px] font-semibold sm:text-base sm:leading-6">
            {summarizeHistoryItems(item)}
          </span>
          <span className="truncate text-[13px] leading-[18px] text-muted-foreground sm:hidden">
            {mobileSub}
          </span>
          <span className="hidden truncate text-[13.5px] leading-5 text-muted-foreground sm:block">
            {desktopSub}
          </span>
        </span>

        <span
          className={cn(
            'shrink-0 text-right text-[15px] font-bold tabular-nums sm:text-base',
            isIncome ? 'text-[var(--riwayat-in)]' : 'text-[var(--riwayat-out)]',
          )}
        >
          {isIncome ? '+' : '−'}
          {formatRupiah(amount)}
        </span>
      </button>
    </li>
  )
}

export default TransactionHistoryRow
