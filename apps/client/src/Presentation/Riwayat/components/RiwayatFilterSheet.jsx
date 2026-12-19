import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import Modal from '@/components/common/Modal'
import { cn } from '@/lib/utils'
import { PERIOD_OPTIONS, resolvePeriodBounds } from '@/utils/periodFilter'
import { CHANNEL_FILTER_OPTIONS } from '@/utils/channels'

function FilterGroup({ label, children }) {
  return (
    <section className="space-y-2.5">
      <h3 className="text-sm font-bold text-foreground">{label}</h3>
      {children}
    </section>
  )
}

function RiwayatFilterSheet({
  period,
  onPeriodChange,
  startDate,
  onStartDateChange,
  endDate,
  onEndDateChange,
  channelFilter,
  onChannelChange,
  onClose,
  resultCount,
}) {
  const invalidRange = period === 'custom' && startDate && endDate && startDate > endDate

  const reset = () => {
    onPeriodChange?.('minggu')
    onChannelChange?.('semua')
    const bounds = resolvePeriodBounds('minggu')
    onStartDateChange?.(bounds.start)
    onEndDateChange?.(bounds.end)
  }

  return (
    <Modal labelledBy="riwayat-filter-title" onClose={onClose}>
      <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4 sm:px-6">
        <h2 id="riwayat-filter-title" className="font-brand text-xl font-bold text-foreground">
          Filter
        </h2>
        <Button type="button" variant="ghost" onClick={reset} className="h-10 px-3 text-sm font-semibold">
          Atur ulang
        </Button>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
        <FilterGroup label="Periode">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {PERIOD_OPTIONS.map((option) => (
              <Button
                key={option.value}
                type="button"
                variant={period === option.value ? 'default' : 'outline'}
                aria-pressed={period === option.value}
                onClick={() => onPeriodChange?.(option.value)}
                className="h-11 rounded-xl px-2 text-xs font-semibold sm:text-sm"
              >
                {option.label}
              </Button>
            ))}
          </div>
        </FilterGroup>

        {period === 'custom' && (
          <FilterGroup label="Rentang tanggal">
            <div className="grid grid-cols-2 gap-3">
              <label className="min-w-0 space-y-1.5 text-xs font-semibold text-muted-foreground">
                Dari
                <Input
                  type="date"
                  value={startDate}
                  onChange={(event) => onStartDateChange?.(event.currentTarget.value)}
                  className="h-11 border-input bg-card text-sm text-foreground"
                />
              </label>
              <label className="min-w-0 space-y-1.5 text-xs font-semibold text-muted-foreground">
                Sampai
                <Input
                  type="date"
                  value={endDate}
                  onChange={(event) => onEndDateChange?.(event.currentTarget.value)}
                  className="h-11 border-input bg-card text-sm text-foreground"
                />
              </label>
            </div>
            {invalidRange && (
              <p role="alert" className="text-sm font-medium text-destructive">
                Tanggal akhir harus sama atau setelah tanggal awal.
              </p>
            )}
          </FilterGroup>
        )}

        <FilterGroup label="Kanal">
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
                    'min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors',
                    active
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-muted-foreground hover:text-foreground',
                  )}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </FilterGroup>
      </div>

      <div className="shrink-0 border-t border-border px-5 py-4 sm:px-6">
        <Button
          type="button"
          disabled={Boolean(invalidRange)}
          onClick={onClose}
          className="h-12 w-full rounded-xl text-sm font-bold"
        >
          Tampilkan {resultCount} transaksi
        </Button>
      </div>
    </Modal>
  )
}

export default RiwayatFilterSheet
