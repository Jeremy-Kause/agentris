import { CalendarDays } from 'lucide-react'
import DateRangeFilter from '@/components/common/DateRangeFilter'
import { cn } from '@/lib/utils'
import { DASHBOARD_PERIODS, formatPeriodRangeText } from '../utils/dashboardFormat'

function DashboardPeriodBar({
  period,
  onPeriodChange,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  activeRange,
  invalidDateRange = false,
}) {
  const isCustom = period === 'custom'
  const rangeText = formatPeriodRangeText(
    period,
    activeRange?.startDate || startDate,
    activeRange?.endDate || endDate,
  )

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-col gap-1.5 lg:flex-row lg:items-center lg:gap-3.5">
        <span className="hidden items-center gap-2 text-[15px] font-semibold tabular-nums text-foreground lg:inline-flex">
          <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-primary" />
          <span>{rangeText}</span>
        </span>

        <div
          role="tablist"
          aria-label="Periode"
          className="grid grid-cols-4 gap-1 rounded-[14px] bg-secondary p-1 lg:inline-flex"
        >
          {DASHBOARD_PERIODS.map((item) => {
            const active = period === item.value
            return (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onPeriodChange?.(item.value)}
                className={cn(
                  'h-11 min-w-0 cursor-pointer rounded-[10px] px-2 text-sm font-semibold whitespace-nowrap transition-colors lg:h-10 lg:px-4 lg:text-[14.5px]',
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-secondary-foreground hover:text-foreground',
                )}
              >
                {item.label}
              </button>
            )
          })}

          <button
            type="button"
            role="tab"
            aria-selected={isCustom}
            aria-label="Pilih tanggal sendiri"
            onClick={() => onPeriodChange?.('custom')}
            className={cn(
              'hidden h-10 cursor-pointer items-center gap-1.5 rounded-[10px] px-3.5 text-[14.5px] font-semibold whitespace-nowrap transition-colors lg:inline-flex',
              isCustom
                ? 'bg-primary text-primary-foreground'
                : 'text-secondary-foreground hover:text-foreground',
            )}
          >
            <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
            <span>Pilih tanggal</span>
          </button>
        </div>

        <div className="flex items-center justify-between px-1 lg:hidden">
          <span className="text-[15px] font-semibold tabular-nums text-foreground">
            {rangeText}
          </span>
          <button
            type="button"
            aria-expanded={isCustom}
            onClick={() => onPeriodChange?.(isCustom ? 'minggu' : 'custom')}
            className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-lg px-1.5 text-sm font-bold text-primary transition-colors hover:bg-secondary/70"
          >
            <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
            <span>{isCustom ? 'Tutup tanggal' : 'Pilih tanggal'}</span>
          </button>
        </div>
      </div>

      {isCustom && (
        <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-3.5 sm:p-4">
          <DateRangeFilter
            idPrefix="dashboard"
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={onStartDateChange}
            onEndDateChange={onEndDateChange}
          />
          {invalidDateRange && (
            <p
              role="alert"
              className="text-sm font-semibold text-[var(--dashboard-danger)]"
            >
              Tanggal awal tidak boleh melebihi tanggal akhir.
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default DashboardPeriodBar
