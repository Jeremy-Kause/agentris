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
import { formatLocalDate, formatMediumDate, parseLocalDate } from '@/utils/date'

function DateInput({
  id = 'transaction-date',
  label = 'Tanggal',
  value,
  onChange,
  onBlur,
  error = '',
  disabled = false,
  layout = 'stacked',
  placeholder = 'Pilih tanggal',
  formatValue = formatMediumDate,
  align = 'start',
  className = '',
  triggerClassName = '',
}) {
  const [open, setOpen] = useState(false)
  const isStacked = layout === 'stacked'
  const selectedDate = parseLocalDate(value)
  const text = value ? formatValue(value) : placeholder

  const handleOpenChange = (nextOpen) => {
    setOpen(nextOpen)
    if (!nextOpen) onBlur?.()
  }

  const handleSelect = (date) => {
    if (!date) return
    onChange?.(formatLocalDate(date))
    setOpen(false)
  }

  return (
    <div
      className={
        isStacked
          ? `flex min-w-0 flex-col gap-1.5 ${className}`
          : `flex items-center gap-2 ${className}`
      }
    >
      <label
        htmlFor={id}
        className={
          isStacked
            ? 'text-base font-semibold text-foreground'
            : 'text-base font-medium text-muted-foreground'
        }
      >
        {label}
      </label>
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger
          id={id}
          type="button"
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            'inline-flex h-11 min-w-0 cursor-pointer items-center justify-between gap-2 rounded-xl border bg-card px-3.5 text-left text-base text-foreground transition-colors hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60',
            isStacked ? 'w-full' : 'flex-1 sm:flex-none',
            error ? 'border-2 border-destructive' : 'border-input',
            !value && 'text-muted-foreground',
            triggerClassName,
          )}
        >
          <span className="truncate">{text}</span>
          <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-primary" />
        </PopoverTrigger>
        <PopoverContent
          align={align}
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
        <p id={`${id}-error`} role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

export default DateInput
