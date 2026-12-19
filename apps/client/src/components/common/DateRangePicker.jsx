import { useState } from 'react'
import { CalendarDays, ChevronDown } from 'lucide-react'
import { id as idLocale } from 'date-fns/locale'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { formatLocalDate, formatMediumDate, parseLocalDate } from '@/utils/date'

// Filter rentang tanggal: satu tombol yang membuka kalender shadcn. Nilai berupa 'YYYY-MM-DD'.
function DateRangePicker({ label = 'Rentang tanggal', startDate, endDate, onChange, invalid, className }) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState()

  const text =
    startDate && endDate
      ? `${formatMediumDate(startDate)} – ${formatMediumDate(endDate)}`
      : 'Pilih rentang tanggal'

  const handleOpenChange = (next) => {
    if (next) {
      const from = parseLocalDate(startDate)
      setDraft(from ? { from, to: parseLocalDate(endDate) ?? from } : undefined)
    }
    setOpen(next)
  }

  const apply = () => {
    const a = formatLocalDate(draft.from)
    const b = formatLocalDate(draft.to ?? draft.from)
    onChange(a <= b ? a : b, a <= b ? b : a)
    setOpen(false)
  }

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <span className="text-sm font-semibold text-foreground">{label}</span>
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger
          type="button"
          aria-label={`${label}: ${text}`}
          aria-invalid={invalid || undefined}
          className={cn(
            'inline-flex h-12 w-full cursor-pointer items-center gap-2 rounded-xl border bg-card px-3.5 text-left text-[15px] font-medium text-foreground transition-colors hover:bg-secondary/60',
            invalid ? 'border-2 border-destructive' : 'border-input',
          )}
        >
          <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-primary" />
          <span className="min-w-0 flex-1 truncate tabular-nums">{text}</span>
          <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        </PopoverTrigger>

        <PopoverContent
          align="start"
          sideOffset={8}
          className="z-[70] w-auto rounded-2xl border border-border bg-popover p-3 text-popover-foreground shadow-xl"
        >
          <Calendar
            mode="range"
            locale={idLocale}
            selected={draft}
            onSelect={setDraft}
            defaultMonth={draft?.from}
            className="p-0 [--cell-size:--spacing(9)]"
          />
          <div className="mt-2.5 flex justify-end gap-2 border-t border-border pt-2.5">
            <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)} className="h-9 rounded-xl border-input">
              Batal
            </Button>
            <Button type="button" size="sm" disabled={!draft?.from} onClick={apply} className="h-9 rounded-xl px-4">
              Terapkan
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}

export default DateRangePicker
