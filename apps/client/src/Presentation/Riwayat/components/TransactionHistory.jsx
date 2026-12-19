import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatRupiah } from '@/utils/formatRupiah'
import { formatHistoryDay, groupHistoryByDate } from '../utils/transactionHistory'
import TransactionHistoryRow from './TransactionHistoryRow'

function TransactionHistory({
  items = [],
  loading = false,
  error = null,
  typeFilter = 'semua',
  onTypeFilterChange,
  searchQuery = '',
  onSearchChange,
  onOpenFilters,
  activeFilterCount = 0,
  onSelectTransaction,
  onRetry,
  onGoToCatat,
}) {
  const [visibleGroupCount, setVisibleGroupCount] = useState(7)
  const groups = useMemo(() => groupHistoryByDate(items), [items])
  const visibleGroups = groups.slice(0, visibleGroupCount)
  const hasMore = groups.length > visibleGroupCount

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <div className="shrink-0 space-y-3 border-b border-border p-3 sm:p-4">
        <div className="flex gap-2">
          <label className="relative min-w-0 flex-1">
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange?.(event.currentTarget.value)}
              placeholder="Cari transaksi..."
              aria-label="Cari transaksi"
              className="h-12 rounded-xl border-input bg-card pr-3 pl-10 text-base placeholder:text-muted-foreground"
            />
          </label>
          <Button
            type="button"
            variant="outline"
            onClick={onOpenFilters}
            aria-label={activeFilterCount ? `Filter, ${activeFilterCount} aktif` : 'Filter transaksi'}
            className="relative size-12 shrink-0 rounded-xl border-input bg-card"
          >
            <SlidersHorizontal aria-hidden="true" className="size-5" />
            {activeFilterCount > 0 && (
              <span className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                {activeFilterCount}
              </span>
            )}
          </Button>
        </div>

        <div role="group" aria-label="Jenis transaksi" className="grid grid-cols-3 rounded-xl bg-secondary p-1">
          {[
            { label: 'Semua', value: 'semua' },
            { label: 'Masuk', value: 'pemasukan' },
            { label: 'Keluar', value: 'pengeluaran' },
          ].map(({ label, value }) => (
            <button
              key={value}
              type="button"
              aria-pressed={typeFilter === value}
              onClick={() => onTypeFilterChange?.(value)}
              className={`min-h-11 rounded-lg px-2 text-sm font-bold transition-colors ${typeFilter === value ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {loading ? (
          <div aria-label="Memuat riwayat transaksi" aria-busy="true" className="space-y-5 p-4">
            {[0, 1, 2].map((group) => (
              <div key={group} className="space-y-3">
                <div className="h-4 w-40 animate-pulse rounded bg-secondary" />
                {[0, 1, 2].map((row) => (
                  <div key={row} className="flex items-center gap-3 py-2">
                    <div className="size-10 animate-pulse rounded-full bg-secondary" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-2/3 animate-pulse rounded bg-secondary" />
                      <div className="h-3 w-1/2 animate-pulse rounded bg-secondary" />
                    </div>
                    <div className="h-4 w-20 animate-pulse rounded bg-secondary" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="flex min-h-56 flex-col items-center justify-center gap-3 px-6 text-center">
            <p className="max-w-sm text-sm text-muted-foreground">Riwayat belum dapat dimuat. Periksa koneksi lalu coba lagi.</p>
            <Button type="button" variant="outline" onClick={onRetry} className="h-11 rounded-xl">Coba lagi</Button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <p className="font-brand text-base font-bold text-foreground">
              {searchQuery ? 'Transaksi tidak ditemukan' : 'Belum ada transaksi'}
            </p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              {searchQuery
                ? 'Coba kata kunci atau filter lain.'
                : 'Catatan pemasukan dan pengeluaran akan muncul di sini.'}
            </p>
            {!searchQuery && (
              <Button type="button" onClick={onGoToCatat} className="mt-4 h-11 rounded-xl px-5">
                Catat sekarang
              </Button>
            )}
          </div>
        ) : (
          <>
            {visibleGroups.map(({ date, rows }) => {
              const subtotal = rows.reduce(
                (sum, row) => sum + (row.tipe === 'pemasukan' ? row.totalHarga : -row.totalHarga),
                0,
              )
              return (
                <section key={date} aria-label={formatHistoryDay(date)}>
                  <div className="sticky top-0 z-[1] flex min-h-9 items-center justify-between gap-3 border-y border-border bg-[#faf8f5] px-4 py-2 text-xs font-bold sm:px-5 sm:text-sm">
                  <h2 className="truncate text-foreground">{formatHistoryDay(date)}</h2>
                    <span className={`shrink-0 tabular-nums ${subtotal < 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                      {subtotal > 0 ? '+' : subtotal < 0 ? '−' : ''}{formatRupiah(Math.abs(subtotal))}
                    </span>
                  </div>
                  <ul>
                    {rows.map((item) => (
                      <TransactionHistoryRow
                        key={`${item.tipe}-${item.transaksiId || item.id}`}
                        item={item}
                        onSelect={onSelectTransaction}
                      />
                    ))}
                  </ul>
                </section>
              )
            })}
            {hasMore && (
              <div className="p-4 text-center">
                <Button type="button" variant="outline" onClick={() => setVisibleGroupCount((count) => count + 7)} className="h-11 rounded-xl px-5">
                  Muat lebih
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}

export default TransactionHistory
