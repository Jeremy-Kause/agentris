import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { CHANNEL_FILTER_OPTIONS } from '@/utils/channels'
import { formatRupiah } from '@/utils/formatRupiah'
import { formatHistoryDay, groupHistoryByDate } from '../utils/transactionHistory'
import TransactionHistoryRow from './TransactionHistoryRow'

function TransactionHistory({
  items = [],
  periodTotal = 0,
  periodLabel = 'periode ini',
  typeCounts = { semua: 0, pemasukan: 0, pengeluaran: 0 },
  loading = false,
  error = null,
  invalidDateRange = false,
  typeFilter = 'semua',
  onTypeFilterChange,
  channelFilter = 'semua',
  onChannelChange,
  searchQuery = '',
  onSearchChange,
  hasActiveFilters = false,
  onResetFilters,
  onOpenFilters,
  activeFilterCount = 0,
  selectedId = null,
  onSelectTransaction,
  onRetry,
  onGoToCatat,
}) {
  const [visibleGroupCount, setVisibleGroupCount] = useState(7)
  const groups = useMemo(() => groupHistoryByDate(items), [items])
  const visibleGroups = groups.slice(0, visibleGroupCount)
  const hasMore = groups.length > visibleGroupCount

  const typeTabs = [
    { label: 'Semua', mobileLabel: 'Semua', value: 'semua', count: typeCounts.semua },
    {
      label: 'Pemasukan',
      mobileLabel: 'Masuk',
      value: 'pemasukan',
      count: typeCounts.pemasukan,
    },
    {
      label: 'Pengeluaran',
      mobileLabel: 'Keluar',
      value: 'pengeluaran',
      count: typeCounts.pengeluaran,
    },
  ]

  const emptyPeriodHeading =
    periodLabel === 'Hari ini'
      ? 'Belum ada transaksi hari ini'
      : 'Belum ada transaksi'

  return (
    <section aria-label="Daftar transaksi" className="flex min-w-0 flex-col gap-3 sm:gap-3.5">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="relative min-w-0 flex-1 sm:min-w-[220px]">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 stroke-[2] text-muted-foreground"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange?.(event.currentTarget.value)}
              placeholder="Cari transaksi…"
              aria-label="Cari transaksi"
              className="h-12 rounded-xl border-input bg-card pr-3.5 pl-11 text-base text-foreground shadow-none placeholder:text-[var(--riwayat-placeholder)] focus-visible:border-ring focus-visible:ring-0 md:text-base"
            />
          </div>

          <button
            type="button"
            onClick={onOpenFilters}
            aria-label={activeFilterCount ? `Filter, ${activeFilterCount} aktif` : 'Filter'}
            className="relative grid size-12 shrink-0 cursor-pointer place-items-center rounded-xl border border-input bg-card text-primary transition-colors hover:bg-secondary/60 lg:hidden"
          >
            <SlidersHorizontal aria-hidden="true" className="size-5 stroke-[2]" />
            {activeFilterCount > 0 && (
              <span className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Jenis transaksi"
          className="grid grid-cols-3 gap-1 rounded-[14px] bg-secondary p-1 sm:inline-flex sm:w-auto sm:shrink-0"
        >
          {typeTabs.map(({ label, mobileLabel, value, count }) => {
            const active = typeFilter === value
            return (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTypeFilterChange?.(value)}
                className={cn(
                  'inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] px-2 text-[14.5px] font-semibold whitespace-nowrap transition-colors sm:h-10 sm:gap-2 sm:px-3.5',
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-transparent text-secondary-foreground hover:text-foreground',
                )}
              >
                <span className="sm:hidden">{mobileLabel}</span>
                <span className="hidden sm:inline">{label}</span>
                <span
                  className={cn(
                    'hidden rounded-full px-[7px] py-[1px] text-xs font-semibold tabular-nums sm:inline',
                    active
                      ? 'bg-white/20 text-primary-foreground'
                      : 'bg-card text-secondary-foreground',
                  )}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Kanal"
        className="hidden flex-wrap gap-2 lg:flex"
      >
        {CHANNEL_FILTER_OPTIONS.map(({ label, value }) => {
          const active = channelFilter === value
          return (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChannelChange?.(value)}
              className={cn(
                'inline-flex h-9 cursor-pointer items-center rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-colors',
                active
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-input bg-card text-foreground hover:bg-secondary/60',
              )}
            >
              {label === 'Semua' ? 'Semua kanal' : label}
            </button>
          )
        })}
      </div>

      {invalidDateRange ? null : (
        <div className="-mx-4 overflow-hidden border-y border-border bg-card sm:mx-0 sm:rounded-2xl sm:border">
          {loading ? (
            <div role="status" aria-label="Memuat riwayat" aria-busy="true">
              <div className="flex h-9 items-center border-b border-[var(--riwayat-divider)] bg-[var(--riwayat-head)] px-4 sm:h-10 sm:px-5">
                <span className="h-3 w-32 animate-pulse rounded-md bg-border motion-reduce:animate-none" />
              </div>
              {[0, 1, 2, 3, 4, 5].map((row) => (
                <div
                  key={row}
                  className="grid h-[68px] grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-3 border-b border-[var(--riwayat-divider)] px-4 sm:grid-cols-[48px_40px_minmax(0,1fr)_auto] sm:gap-3.5 sm:px-5"
                >
                  <span className="hidden h-3 w-10 animate-pulse rounded-md bg-border motion-reduce:animate-none sm:block" />
                  <span className="size-10 animate-pulse rounded-full bg-border motion-reduce:animate-none" />
                  <div className="flex flex-col gap-2">
                    <span className="h-3.5 w-2/3 animate-pulse rounded-md bg-border motion-reduce:animate-none" />
                    <span className="h-2.5 w-28 animate-pulse rounded-md bg-border motion-reduce:animate-none" />
                  </div>
                  <span className="h-3.5 w-16 animate-pulse rounded-md bg-border motion-reduce:animate-none" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div
              role="alert"
              className="flex min-h-52 flex-col items-center justify-center gap-3 px-6 py-12 text-center"
            >
              <p className="text-[15px] font-semibold text-foreground">
                Riwayat belum dapat dimuat
              </p>
              <button
                type="button"
                onClick={onRetry}
                className="h-11 cursor-pointer rounded-xl bg-primary px-5 text-[15px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Coba lagi
              </button>
            </div>
          ) : periodTotal === 0 && !hasActiveFilters ? (
            <div className="flex min-h-56 flex-col items-center justify-center gap-3.5 px-6 py-12 text-center">
              <p className="text-[16px] font-semibold text-foreground">
                {emptyPeriodHeading}
              </p>
              <button
                type="button"
                onClick={onGoToCatat}
                className="h-12 cursor-pointer rounded-xl bg-primary px-5 text-[15px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Catat sekarang
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex min-h-48 flex-col items-center justify-center gap-3.5 px-6 py-12 text-center">
              <p className="text-[15px] text-muted-foreground">
                Tidak ada transaksi yang cocok.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="h-11 cursor-pointer rounded-xl border border-input bg-card px-5 text-[15px] font-semibold text-foreground transition-colors hover:bg-secondary/60"
                >
                  Reset filter
                </button>
              )}
            </div>
          ) : (
            <>
              {visibleGroups.map(({ date, rows }) => {
                const subtotal = rows.reduce(
                  (sum, row) =>
                    sum + (row.tipe === 'pemasukan' ? row.totalHarga : -row.totalHarga),
                  0,
                )
                return (
                  <section key={date} aria-label={formatHistoryDay(date)}>
                    <div className="flex h-9 items-center justify-between gap-3 border-b border-[var(--riwayat-divider)] bg-[var(--riwayat-head)] px-4 sm:h-10 sm:px-5">
                      <h2 className="truncate text-[13px] font-bold text-secondary-foreground sm:text-[13.5px]">
                        {formatHistoryDay(date)}
                      </h2>
                      <span className="shrink-0 text-[13px] font-semibold text-muted-foreground tabular-nums sm:text-[13.5px]">
                        {subtotal < 0 ? '−' : '+'}
                        {formatRupiah(Math.abs(subtotal))}
                      </span>
                    </div>
                    <ul>
                      {rows.map((item) => {
                        const rowKey = `${item.tipe}-${item.transaksiId || item.id}`
                        return (
                          <TransactionHistoryRow
                            key={rowKey}
                            item={item}
                            selected={selectedId === rowKey}
                            onSelect={onSelectTransaction}
                          />
                        )
                      })}
                    </ul>
                  </section>
                )
              })}

              {hasMore && (
                <div className="p-4 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleGroupCount((count) => count + 7)}
                    className="h-11 cursor-pointer rounded-xl border border-input bg-card px-5 text-[15px] font-semibold text-foreground transition-colors hover:bg-secondary/60"
                  >
                    Muat lebih
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  )
}

export default TransactionHistory
