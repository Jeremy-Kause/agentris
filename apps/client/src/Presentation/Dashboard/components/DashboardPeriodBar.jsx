import { useState } from 'react'
import {
  ArrowLeft,
  CalendarDays,
  CalendarRange,
  Check,
  ChevronDown,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { id as idLocale } from 'date-fns/locale'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { parseLocalDate } from '@/utils/date'
import { DASHBOARD_PERIODS, formatPeriodRangeText } from '../utils/dashboardFormat'

function toDateKey(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function DashboardPeriodBar({
  period,
  onPeriodChange,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  activeRange,
}) {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState('list')
  const [draftRange, setDraftRange] = useState(undefined)

  const isCustom = period === 'custom'
  const activeStart = activeRange?.startDate || startDate
  const activeEnd = activeRange?.endDate || endDate
  const rangeText = formatPeriodRangeText(period, activeStart, activeEnd)
  const currentPresetLabel =
    DASHBOARD_PERIODS.find((item) => item.value === period)?.label ?? 'Rentang'

  const handleOpenChange = (nextOpen) => {
    setOpen(nextOpen)
    if (!nextOpen) setMode('list')
  }

  const handleSelectPreset = (nextPeriod) => {
    onPeriodChange?.(nextPeriod)
    setOpen(false)
    setMode('list')
  }

  const openRangeView = () => {
    const from = parseLocalDate(activeStart)
    const to = parseLocalDate(activeEnd)
    setDraftRange(from ? { from, to: to ?? from } : undefined)
    setMode('range')
  }

  const handleApplyRange = () => {
    if (!draftRange?.from) return
    const fromKey = toDateKey(draftRange.from)
    const toKey = toDateKey(draftRange.to || draftRange.from)
    if (!fromKey) return

    const [sortedStart, sortedEnd] =
      fromKey <= toKey ? [fromKey, toKey] : [toKey, fromKey]
    onStartDateChange?.(sortedStart)
    onEndDateChange?.(sortedEnd)
    onPeriodChange?.('custom')
    setOpen(false)
    setMode('list')
  }

  const draftPreview = draftRange?.from
    ? formatPeriodRangeText(
        'custom',
        toDateKey(draftRange.from),
        toDateKey(draftRange.to || draftRange.from),
      )
    : 'Pilih rentang tanggal'

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        type="button"
        aria-label={`Filter periode: ${currentPresetLabel}, ${rangeText}`}
        className="inline-flex h-10 max-w-full cursor-pointer items-center gap-2 rounded-xl border border-input bg-card px-3 text-[13.5px] font-semibold text-foreground transition-colors hover:bg-secondary/60 pointer-coarse:h-11"
      >
        <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-primary" />
        <span className="truncate tabular-nums">
          <span className="sm:hidden">{isCustom ? rangeText : currentPresetLabel}</span>
          <span className="hidden sm:inline">
            {isCustom ? rangeText : `${currentPresetLabel} · ${rangeText}`}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground"
        />
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        className={cn(
          'dashboard-audit-theme z-50 rounded-2xl border border-border bg-popover text-popover-foreground shadow-xl',
          mode === 'range' ? 'w-auto p-3' : 'w-60 p-2',
        )}
      >
        <div className={cn('flex flex-col gap-0.5', mode !== 'list' && 'hidden')}>
          <p className="px-3 py-1.5 text-xs font-semibold text-muted-foreground tabular-nums">
            {rangeText}
          </p>

          {DASHBOARD_PERIODS.map((item) => {
            const active = period === item.value
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => handleSelectPreset(item.value)}
                className={cn(
                  'flex h-10 w-full cursor-pointer items-center justify-between rounded-xl px-3 text-left text-sm font-medium transition-colors',
                  active
                    ? 'bg-accent font-semibold text-primary'
                    : 'text-foreground hover:bg-secondary/70',
                )}
              >
                <span>{item.label}</span>
                {active && (
                  <Check aria-hidden="true" className="size-4 text-primary" />
                )}
              </button>
            )
          })}

          <div className="my-1 h-px bg-[var(--dashboard-divider)]" />

          <button
            type="button"
            onClick={openRangeView}
            className={cn(
              'flex h-10 w-full cursor-pointer items-center justify-between rounded-xl px-3 text-left text-sm font-semibold transition-colors',
              isCustom
                ? 'bg-accent text-primary'
                : 'text-primary hover:bg-secondary/70',
            )}
          >
            <span className="inline-flex items-center gap-2">
              <CalendarRange aria-hidden="true" className="size-4 shrink-0" />
              <span>Rentang tanggal</span>
            </span>
            {isCustom && (
              <Check aria-hidden="true" className="size-4 shrink-0" />
            )}
          </button>
        </div>

        <div className={cn('flex flex-col gap-2.5', mode !== 'range' && 'hidden')}>
          <div className="flex items-center justify-between gap-2 border-b border-[var(--dashboard-divider)] pb-2">
            <button
              type="button"
              onClick={() => setMode('list')}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-2 text-xs font-semibold text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
            >
              <ArrowLeft aria-hidden="true" className="size-3.5" />
              <span>Kembali</span>
            </button>
            <span className="text-xs font-bold text-foreground tabular-nums">
              {draftPreview}
            </span>
          </div>

          <Calendar
            mode="range"
            locale={idLocale}
            selected={draftRange}
            onSelect={setDraftRange}
            className="p-0 [--cell-size:--spacing(8)]"
          />

          <div className="flex items-center justify-end gap-2 border-t border-[var(--dashboard-divider)] pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setMode('list')}
              className="h-9 cursor-pointer rounded-xl border-input"
            >
              Batal
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!draftRange?.from}
              onClick={handleApplyRange}
              className="h-9 cursor-pointer rounded-xl px-4"
            >
              Terapkan
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export default DashboardPeriodBar
