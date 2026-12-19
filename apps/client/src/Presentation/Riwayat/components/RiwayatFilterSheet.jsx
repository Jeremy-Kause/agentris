import { CalendarDays, Check, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { CHANNEL_FILTER_OPTIONS } from '@/utils/channels'
import { resolvePeriodBounds } from '@/utils/periodFilter'
import { formatPeriodRangeLabel } from '../utils/periodLabel'
import RiwayatDialog from './RiwayatDialog'

const PERIOD_CHIPS = [
  { value: 'hari', label: 'Hari ini' },
  { value: 'minggu', label: '7 hari' },
  { value: 'bulan', label: 'Bulan ini' },
  { value: 'tahun', label: 'Tahun ini' },
]

function RiwayatFilterSheet({
  period,
  onPeriodChange,
  startDate,
  onStartDateChange,
  endDate,
  onEndDateChange,
  typeFilter,
  onTypeFilterChange,
  channelFilter,
  onChannelChange,
  onClose,
  resultCount,
}) {
  const invalidRange = Boolean(
    period === 'custom' && startDate && endDate && startDate > endDate,
  )
  const rangeLabel = formatPeriodRangeLabel(period, startDate, endDate)

  const reset = () => {
    onTypeFilterChange?.('semua')
    onPeriodChange?.('minggu')
    onChannelChange?.('semua')
    const bounds = resolvePeriodBounds('minggu')
    onStartDateChange?.(bounds.start)
    onEndDateChange?.(bounds.end)
  }

  return (
    <RiwayatDialog
      labelledBy="riwayat-filter-title"
      onClose={onClose}
      className="sm:max-w-[460px]"
    >
      <div className="flex justify-center pt-2.5 pb-0.5 sm:hidden">
        <span aria-hidden="true" className="h-1 w-10 rounded-full bg-[#c9c2bb]" />
      </div>

      <div className="flex shrink-0 items-center justify-between gap-2 pt-1 pr-2 pb-2 pl-5 sm:px-6 sm:pt-5">
        <h2
          id="riwayat-filter-title"
          className="font-brand text-xl leading-7 font-extrabold text-foreground"
        >
          Filter
        </h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={reset}
            className="h-11 cursor-pointer rounded-[10px] px-3 text-[14.5px] font-semibold text-primary transition-colors hover:bg-accent/60"
          >
            Atur ulang
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="grid size-11 cursor-pointer place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X aria-hidden="true" className="size-[22px] stroke-[2.2]" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-[18px] overflow-y-auto px-5 pt-1 pb-4 sm:px-6">
        <div role="group" aria-labelledby="filter-lbl-jenis" className="flex flex-col gap-2">
          <span id="filter-lbl-jenis" className="text-sm font-semibold text-foreground">
            Jenis
          </span>
          <div
            role="tablist"
            className="grid grid-cols-3 gap-1 rounded-xl bg-secondary p-1"
          >
            {[
              { value: 'semua', label: 'Semua' },
              { value: 'pemasukan', label: 'Masuk' },
              { value: 'pengeluaran', label: 'Keluar' },
            ].map(({ value, label }) => {
              const active = typeFilter === value
              return (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTypeFilterChange?.(value)}
                  className={cn(
                    'h-11 cursor-pointer rounded-[9px] text-[14.5px] font-semibold transition-colors',
                    active
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-transparent text-secondary-foreground hover:text-foreground',
                  )}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>

        <div role="group" aria-labelledby="filter-lbl-kanal" className="flex flex-col gap-2">
          <span id="filter-lbl-kanal" className="text-sm font-semibold text-foreground">
            Kanal
          </span>
          <div className="flex flex-wrap gap-2">
            {CHANNEL_FILTER_OPTIONS.map(({ label, value }) => {
              const active = channelFilter === value
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChannelChange?.(value)}
                  className={cn(
                    'inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-colors',
                    active
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-input bg-card text-foreground hover:bg-secondary/60',
                  )}
                >
                  {active && <Check aria-hidden="true" className="size-3.5 stroke-[3]" />}
                  {label === 'Semua' ? 'Semua kanal' : label}
                </button>
              )
            })}
          </div>
        </div>

        <div role="group" aria-labelledby="filter-lbl-periode" className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <span id="filter-lbl-periode" className="text-sm font-semibold text-foreground">
              Periode
            </span>
            <span className="text-[13.5px] text-muted-foreground tabular-nums">
              {rangeLabel}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {PERIOD_CHIPS.map(({ value, label }) => {
              const active = period === value
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onPeriodChange?.(value)}
                  className={cn(
                    'inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-colors',
                    active
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-input bg-card text-foreground hover:bg-secondary/60',
                  )}
                >
                  {active && <Check aria-hidden="true" className="size-3.5 stroke-[3]" />}
                  {label}
                </button>
              )
            })}
            <button
              type="button"
              aria-pressed={period === 'custom'}
              onClick={() => onPeriodChange?.('custom')}
              className={cn(
                'inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold whitespace-nowrap transition-colors',
                period === 'custom'
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-dashed border-input bg-card text-primary hover:bg-accent/50',
              )}
            >
              <CalendarDays aria-hidden="true" className="size-4 stroke-[2]" />
              Pilih tanggal
            </button>
          </div>
        </div>

        {period === 'custom' && (
          <div className="flex flex-col gap-2">
            <div className="grid grid-cols-2 gap-3">
              <label className="flex min-w-0 flex-col gap-1.5 text-xs font-semibold text-muted-foreground">
                Dari
                <Input
                  type="date"
                  value={startDate}
                  onChange={(event) => onStartDateChange?.(event.currentTarget.value)}
                  className="h-11 rounded-xl border-input bg-card text-sm text-foreground shadow-none focus-visible:border-ring focus-visible:ring-0"
                />
              </label>
              <label className="flex min-w-0 flex-col gap-1.5 text-xs font-semibold text-muted-foreground">
                Sampai
                <Input
                  type="date"
                  value={endDate}
                  aria-invalid={invalidRange}
                  onChange={(event) => onEndDateChange?.(event.currentTarget.value)}
                  className={cn(
                    'h-11 rounded-xl bg-card text-sm text-foreground shadow-none focus-visible:border-ring focus-visible:ring-0',
                    invalidRange
                      ? 'border-2 border-[var(--riwayat-danger)]'
                      : 'border-input',
                  )}
                />
              </label>
            </div>
            {invalidRange && (
              <p role="alert" className="text-sm font-medium text-[var(--riwayat-danger)]">
                Tanggal akhir harus setelah tanggal awal.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-border px-5 pt-3 pb-6 sm:px-6">
        <button
          type="button"
          disabled={invalidRange}
          onClick={onClose}
          className="h-[52px] w-full cursor-pointer rounded-[14px] bg-primary text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Tampilkan {resultCount} transaksi
        </button>
      </div>
    </RiwayatDialog>
  )
}

export default RiwayatFilterSheet
