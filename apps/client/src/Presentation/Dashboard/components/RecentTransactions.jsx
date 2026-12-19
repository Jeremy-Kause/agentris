import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

function RecentTransactions({ items = [], isToday = false, loading = false }) {
  const title = isToday ? 'Transaksi hari ini' : 'Transaksi terbaru'

  if (loading) {
    return (
      <section
        aria-label="Memuat transaksi terbaru"
        aria-busy="true"
        className="flex h-full flex-col rounded-2xl border border-border bg-card p-4 sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="h-5 w-40 animate-pulse rounded-lg bg-secondary motion-reduce:animate-none" />
          <div className="h-4 w-20 animate-pulse rounded bg-secondary motion-reduce:animate-none" />
        </div>
        <div className="divide-y divide-[var(--dashboard-divider)]">
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className="flex items-center gap-3 py-3.5">
              <div className="size-10 shrink-0 animate-pulse rounded-full bg-secondary motion-reduce:animate-none" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-48 max-w-full animate-pulse rounded bg-secondary motion-reduce:animate-none" />
                <div className="h-3.5 w-28 animate-pulse rounded bg-secondary motion-reduce:animate-none" />
              </div>
              <div className="h-4 w-20 animate-pulse rounded bg-secondary motion-reduce:animate-none" />
            </div>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section
      aria-label="Transaksi terbaru"
      className="flex h-full flex-col rounded-2xl border border-border bg-card pt-4 pb-1 sm:pt-6 sm:pb-2"
    >
      <div className="flex items-center justify-between gap-3 px-4 pb-2.5 sm:px-6 sm:pb-3">
        <h2 className="font-brand text-[17px] leading-6 font-extrabold text-foreground sm:text-lg sm:leading-[26px]">
          {title}
        </h2>
        <Link
          to="/riwayat"
          aria-label="Lihat semua transaksi"
          className="inline-flex min-h-11 items-center rounded-lg px-1 text-sm font-bold text-primary hover:underline sm:min-h-0 sm:text-[14.5px]"
        >
          Lihat semua
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="mx-4 mb-4 flex flex-1 items-center justify-center rounded-xl bg-[var(--dashboard-soft)] px-4 py-8 text-center sm:mx-6 sm:mb-4">
          <p className="text-sm text-muted-foreground">
            Belum ada transaksi pada periode ini.
          </p>
        </div>
      ) : (
        <ul>
          {items.map((entry) => {
            const Icon = entry.isIncome ? ArrowDownLeft : ArrowUpRight
            return (
              <li
                key={entry.id}
                className="grid min-h-[64px] grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-3 border-t border-[var(--dashboard-divider)] px-4 py-2.5 sm:grid-cols-[48px_40px_minmax(0,1fr)_auto] sm:gap-3.5 sm:px-6"
              >
                <span className="hidden text-sm tabular-nums text-muted-foreground sm:inline">
                  {entry.time || '—'}
                </span>

                <span
                  className={cn(
                    'grid size-10 shrink-0 place-items-center rounded-full',
                    entry.isIncome
                      ? 'bg-[var(--dashboard-in-soft)] text-[var(--dashboard-in)]'
                      : 'bg-[var(--dashboard-out-soft)] text-[var(--dashboard-out-text)]',
                  )}
                >
                  <Icon aria-hidden="true" className="size-[18px] stroke-[2.4]" />
                </span>

                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-[15px] leading-[22px] font-semibold text-foreground sm:text-[15.5px]">
                    {entry.title}
                  </span>
                  <span className="text-[13px] leading-[18px] text-muted-foreground sm:hidden">
                    {entry.mobileSub}
                  </span>
                  <span className="hidden text-[13.5px] leading-5 text-muted-foreground sm:inline">
                    {entry.desktopSub}
                  </span>
                </div>

                <span
                  className={cn(
                    'shrink-0 text-[15px] font-bold tabular-nums sm:text-[15.5px]',
                    entry.isIncome
                      ? 'text-[var(--dashboard-in)]'
                      : 'text-[var(--dashboard-out-text)]',
                  )}
                >
                  {entry.amount}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default RecentTransactions
