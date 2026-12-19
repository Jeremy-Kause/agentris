import { CalendarDays } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getShiftedLocalDate, getTodayLocalDate, formatShortDate, parseLocalDate } from '@/utils/date'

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
  className = '',
}) {
  const today = getTodayLocalDate()
  const yesterday = getShiftedLocalDate(1)
  const selectedDate = parseLocalDate(value)
  const longDate = selectedDate ? LONG_DATE.format(selectedDate) : ''

  if (variant === 'compact') {
    return (
      <div className={`space-y-1 ${className}`}>
        <label
          htmlFor={id}
          className="relative inline-flex h-11 max-w-44 cursor-pointer items-center gap-2 rounded-xl border border-input bg-card px-3 text-sm font-semibold text-foreground shadow-xs"
        >
          <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
          <span className="truncate">
            {value === today
              ? 'Hari ini'
              : value === yesterday
                ? 'Kemarin'
                : value
                  ? formatShortDate(value)
                  : 'Pilih tanggal'}
          </span>
          <input
            id={id}
            type="date"
            value={value}
            onChange={(event) => onChange?.(event.currentTarget.value)}
            onBlur={onBlur}
            aria-label="Pilih tanggal pengeluaran"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>
        {error && (
          <p id={`${id}-error`} role="alert" className="text-xs font-medium text-destructive">
            {error}
          </p>
        )}
      </div>
    )
  }

  return (
    <div className={`min-w-0 space-y-2 ${className}`}>
      {label && (
        <p className="text-sm font-semibold text-foreground">{label}</p>
      )}
      <div
        role="group"
        aria-label={label || 'Pilih tanggal transaksi'}
        className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_44px] gap-1 rounded-xl bg-secondary p-1"
      >
        <Button
          type="button"
          variant={value === today ? 'default' : 'ghost'}
          aria-pressed={value === today}
          onClick={() => onChange?.(today)}
          className="h-11 min-w-0 flex-col gap-0 rounded-lg px-1.5 leading-tight"
        >
          <span className="text-xs font-semibold">Hari ini</span>
          <span className="text-[11px] font-medium opacity-80">
            {formatShortDate(today)}
          </span>
        </Button>
        <Button
          type="button"
          variant={value === yesterday ? 'default' : 'ghost'}
          aria-pressed={value === yesterday}
          onClick={() => onChange?.(yesterday)}
          className="h-11 min-w-0 flex-col gap-0 rounded-lg px-1.5 leading-tight"
        >
          <span className="text-xs font-semibold">Kemarin</span>
          <span className="text-[11px] font-medium opacity-80">
            {formatShortDate(yesterday)}
          </span>
        </Button>
        <label
          htmlFor={id}
          title="Pilih tanggal lain"
          className="relative grid h-11 w-11 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-card hover:text-foreground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
        >
          <CalendarDays aria-hidden="true" className="size-5" />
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
      {longDate && (
        <p className="text-xs font-medium text-muted-foreground">{longDate}</p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

export default CatatanDateSelect
