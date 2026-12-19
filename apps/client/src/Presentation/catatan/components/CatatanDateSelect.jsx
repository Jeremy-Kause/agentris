import { CalendarDays } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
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

function CatatanDateSelect({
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
  const today = getTodayLocalDate()
  const yesterday = getShiftedLocalDate(1)
  const selectedDate = parseLocalDate(value)
  const longDate = selectedDate ? LONG_DATE.format(selectedDate) : ''
  const isCustomDate = Boolean(value && value !== today && value !== yesterday)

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
        <label
          htmlFor={id}
          className={cn(
            'relative inline-flex h-11 max-w-44 cursor-pointer items-center gap-2 rounded-xl border bg-card px-3.5 text-[14.5px] font-semibold text-foreground has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring',
            error ? 'border-2 border-[var(--catatan-danger)]' : 'border-input',
          )}
        >
          <CalendarDays aria-hidden="true" className="size-[18px] shrink-0 text-primary" />
          <span className="truncate">{compactLabel}</span>
          <input
            id={id}
            type="date"
            value={value}
            onChange={(event) => onChange?.(event.currentTarget.value)}
            onBlur={onBlur}
            aria-label={value ? `Tanggal: ${compactLabel}` : 'Pilih tanggal pengeluaran'}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>
        {error && (
          <p
            id={`${id}-error`}
            role="alert"
            className="text-xs font-semibold text-[var(--catatan-danger)]"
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
        <button
          type="button"
          role="tab"
          aria-selected={value === today}
          onClick={() => onChange?.(today)}
          className={cn(
            'h-11 min-w-0 cursor-pointer truncate rounded-[9px] px-2 text-sm font-semibold whitespace-nowrap transition-colors sm:text-[14.5px] lg:h-10',
            value === today
              ? 'bg-primary text-primary-foreground'
              : 'text-secondary-foreground hover:text-foreground',
          )}
        >
          {inlineShortDate && value === today
            ? `Hari ini · ${formatShortDate(today)}`
            : 'Hari ini'}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={value === yesterday}
          onClick={() => onChange?.(yesterday)}
          className={cn(
            'h-11 min-w-0 cursor-pointer truncate rounded-[9px] px-2 text-sm font-semibold whitespace-nowrap transition-colors sm:text-[14.5px] lg:h-10',
            value === yesterday
              ? 'bg-primary text-primary-foreground'
              : 'text-secondary-foreground hover:text-foreground',
          )}
        >
          {inlineShortDate && value === yesterday
            ? `Kemarin · ${formatShortDate(yesterday)}`
            : 'Kemarin'}
        </button>

        <label
          htmlFor={id}
          title="Pilih tanggal lain"
          className={cn(
            'relative grid size-11 cursor-pointer place-items-center rounded-[9px] transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring lg:size-10',
            isCustomDate
              ? 'bg-primary text-primary-foreground'
              : 'text-secondary-foreground hover:bg-card/70 hover:text-foreground',
          )}
        >
          <CalendarDays aria-hidden="true" className="size-5 lg:size-[18px]" />
          <input
            id={id}
            type="date"
            value={value}
            onChange={(event) => onChange?.(event.currentTarget.value)}
            onBlur={onBlur}
            aria-label="Pilih tanggal lain"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>
      </div>
      {(showLongDate || isCustomDate) && longDate && (
        <p className="text-[13.5px] text-muted-foreground">{longDate}</p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-sm font-semibold text-[var(--catatan-danger)]"
        >
          {error}
        </p>
      )}
    </div>
  )
}

export default CatatanDateSelect
