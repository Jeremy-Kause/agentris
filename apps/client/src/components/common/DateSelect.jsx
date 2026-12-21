import { useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { id as idLocale } from 'date-fns/locale'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import {
  formatLocalDate,
  formatShortDate,
  getShiftedLocalDate,
  getTodayLocalDate,
  parseLocalDate,
} from '@/utils/date'

const LONG_DATE = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

function DateSelect({
  id,
  value,
  onChange,
  onBlur,
  label = 'Tanggal',
  error = '',
  variant = 'segments',
  showLongDate = false,
  inlineShortDate = false,
  className = '',
}) {
  const [open, setOpen] = useState(false)
  const today = getTodayLocalDate()
  const yesterday = getShiftedLocalDate(1)
  const selectedDate = parseLocalDate(value)
  const longDate = selectedDate ? LONG_DATE.format(selectedDate) : ''
  const isCustomDate = Boolean(value && value !== today && value !== yesterday)

  const handleOpenChange = (nextOpen) => {
    setOpen(nextOpen)
    if (!nextOpen) onBlur?.()
  }

  const handleSelect = (date) => {
    if (!date) return
    onChange?.(formatLocalDate(date))
    setOpen(false)
  }

  const compactLabel =
    value === today
      ? 'Hari ini'
      : value === yesterday
        ? 'Kemarin'
        : value
          ? formatShortDate(value)
          : 'Pilih tanggal'

  if (variant === 'compact') {
    return (
      <div className={cn('space-y-1', className)}>
        <Popover open={open} onOpenChange={handleOpenChange}>
          <PopoverTrigger
            id={id}
            type="button"
            aria-label={value ? `Tanggal: ${compactLabel}` : 'Pilih tanggal pengeluaran'}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className={cn(
              'inline-flex h-11 max-w-44 cursor-pointer items-center gap-2 rounded-xl border bg-card px-3.5 text-[14.5px] font-semibold text-foreground transition-colors hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              error ? 'border-2 border-destructive' : 'border-input',
            )}
          >
            <CalendarDays aria-hidden="true" className="size-[18px] shrink-0 text-primary" />
            <span className="truncate">{compactLabel}</span>
          </PopoverTrigger>
          <PopoverContent
            align="start"
            sideOffset={8}
            className="w-auto rounded-2xl border border-border bg-popover p-3 text-popover-foreground shadow-xl"
          >
            <Calendar
              mode="single"
              locale={idLocale}
              selected={selectedDate ?? undefined}
              defaultMonth={selectedDate ?? undefined}
              onSelect={handleSelect}
              className="p-0 [--cell-size:--spacing(9)]"
            />
          </PopoverContent>
        </Popover>
        {error && (
          <p
            id={`${id}-error`}
            role="alert"
            className="text-xs font-semibold text-destructive"
          >
            {error}
          </p>
        )}
      </div>
    )
  }

  return (
    <div className={cn('min-w-0 space-y-2', className)}>
      {label && <p className="text-sm font-semibold text-foreground">{label}</p>}
      <div
        role="tablist"
        aria-label={label || 'Tanggal transaksi'}
        className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-1 rounded-xl bg-secondary p-1"
      >
        {[
          ['Hari ini', today],
          ['Kemarin', yesterday],
        ].map(([optionLabel, optionValue]) => {
          const active = value === optionValue
          return (
            <button
              key={optionLabel}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange?.(optionValue)}
              className={cn(
                'h-11 min-w-0 cursor-pointer truncate rounded-[9px] px-2 text-sm font-semibold whitespace-nowrap transition-colors sm:text-[14.5px] lg:h-10',
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-secondary-foreground hover:text-foreground',
              )}
            >
              {inlineShortDate && active
                ? `${optionLabel} · ${formatShortDate(optionValue)}`
                : optionLabel}
            </button>
          )
        })}

        <Popover open={open} onOpenChange={handleOpenChange}>
          <PopoverTrigger
            id={id}
            type="button"
            title="Pilih tanggal lain"
            aria-label="Pilih tanggal lain"
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className={cn(
              'grid size-11 cursor-pointer place-items-center rounded-[9px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:size-10',
              isCustomDate
                ? 'bg-primary text-primary-foreground'
                : 'text-secondary-foreground hover:bg-card/70 hover:text-foreground',
            )}
          >
            <CalendarDays aria-hidden="true" className="size-5 lg:size-[18px]" />
          </PopoverTrigger>
          <PopoverContent
            align="end"
            sideOffset={8}
            className="w-auto rounded-2xl border border-border bg-popover p-3 text-popover-foreground shadow-xl"
          >
            <Calendar
              mode="single"
              locale={idLocale}
              selected={selectedDate ?? undefined}
              defaultMonth={selectedDate ?? undefined}
              onSelect={handleSelect}
              className="p-0 [--cell-size:--spacing(9)]"
            />
          </PopoverContent>
        </Popover>
      </div>
      {(showLongDate || isCustomDate) && longDate && (
        <p className="text-[13.5px] text-muted-foreground">{longDate}</p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-sm font-semibold text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  )
}

export default DateSelect
