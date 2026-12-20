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
import { formatLocalDate } from '@/utils/date'
import {
  formatChatChipDate,
  formatChatDateFilterLabel,
  isRangeDateFilter,
  keyToDateObject,
} from '../utils/chatDate'

function ChatDateFilter({ value = 'semua', dates = [], onChange }) {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState('list')
  const [draftRange, setDraftRange] = useState(undefined)

  const isFiltered = value !== 'semua'
  const isRangeActive = isRangeDateFilter(value)
  const triggerLabel = formatChatDateFilterLabel(value)

  const handleOpenChange = (nextOpen) => {
    setOpen(nextOpen)
    if (!nextOpen) {
      setMode('list')
    }
  }

  const openRangePicker = () => {
    if (isRangeDateFilter(value)) {
      setDraftRange({
        from: keyToDateObject(value.from),
        to: keyToDateObject(value.to || value.from),
      })
    } else if (typeof value === 'string' && value !== 'semua') {
      const d = keyToDateObject(value)
      setDraftRange(d ? { from: d, to: d } : undefined)
    } else {
      setDraftRange(undefined)
    }
    setMode('range')
  }

  const handlePickPreset = (nextValue) => {
    onChange?.(nextValue)
    setOpen(false)
    setMode('list')
  }

  const handleApplyRange = () => {
    if (!draftRange?.from) return
    const fromKey = formatLocalDate(draftRange.from)
    const toKey = formatLocalDate(draftRange.to || draftRange.from)
    if (!fromKey) return
    onChange?.({
      from: fromKey <= toKey ? fromKey : toKey,
      to: fromKey <= toKey ? toKey : fromKey,
    })
    setOpen(false)
    setMode('list')
  }

  const draftPreview = draftRange?.from
    ? formatChatDateFilterLabel({
        from: formatLocalDate(draftRange.from),
        to: formatLocalDate(draftRange.to || draftRange.from),
      })
    : 'Pilih tanggal mulai & akhir'

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        type="button"
        aria-label={`Filter tanggal riwayat chat: ${triggerLabel}`}
        className={cn(
          'inline-flex h-9 max-w-[148px] cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 text-[13px] font-semibold transition-colors sm:max-w-[176px]',
          isFiltered
            ? 'border-primary bg-accent text-primary'
            : 'border-input bg-card text-foreground hover:bg-secondary/70',
        )}
      >
        <CalendarDays aria-hidden="true" className="size-3.5 shrink-0 text-primary" />
        <span className="truncate tabular-nums">{triggerLabel}</span>
        <ChevronDown
          aria-hidden="true"
          className="size-3.5 shrink-0 text-muted-foreground"
        />
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        className={cn(
          'chatbot-audit-theme z-[70] rounded-2xl border border-border bg-popover text-popover-foreground shadow-xl',
          mode === 'range' ? 'w-auto p-3' : 'w-56 p-2',
        )}
      >
        <div className={cn('flex flex-col gap-0.5', mode !== 'list' && 'hidden')}>
          <button
            type="button"
            onClick={() => handlePickPreset('semua')}
            className={cn(
              'flex h-9 w-full cursor-pointer items-center justify-between rounded-xl px-3 text-left text-sm font-medium transition-colors',
              value === 'semua'
                ? 'bg-accent font-semibold text-primary'
                : 'text-foreground hover:bg-secondary/70',
            )}
          >
            <span>Semua tanggal</span>
            {value === 'semua' && (
              <Check aria-hidden="true" className="size-4 text-primary" />
            )}
          </button>

          {dates.length > 0 && (
            <div className="my-1 max-h-48 space-y-0.5 overflow-y-auto border-y border-[var(--chat-divider)] py-1">
              {dates.map((dateKey) => {
                const active = value === dateKey
                return (
                  <button
                    key={dateKey}
                    type="button"
                    onClick={() => handlePickPreset(dateKey)}
                    className={cn(
                      'flex h-9 w-full cursor-pointer items-center justify-between rounded-xl px-3 text-left text-sm font-medium transition-colors',
                      active
                        ? 'bg-accent font-semibold text-primary'
                        : 'text-foreground hover:bg-secondary/70',
                    )}
                  >
                    <span className="truncate tabular-nums">
                      {formatChatChipDate(dateKey)}
                    </span>
                    {active && (
                      <Check aria-hidden="true" className="size-4 shrink-0 text-primary" />
                    )}
                  </button>
                )
              })}
            </div>
          )}

          <button
            type="button"
            onClick={openRangePicker}
            className={cn(
              'flex h-9 w-full cursor-pointer items-center justify-between rounded-xl px-3 text-left text-sm font-semibold transition-colors',
              isRangeActive
                ? 'bg-accent text-primary'
                : 'text-primary hover:bg-secondary/70',
            )}
          >
            <span className="inline-flex items-center gap-2">
              <CalendarRange aria-hidden="true" className="size-4 shrink-0" />
              <span>Rentang tanggal</span>
            </span>
            {isRangeActive && (
              <Check aria-hidden="true" className="size-4 shrink-0" />
            )}
          </button>
        </div>

        <div className={cn('flex flex-col gap-2.5', mode !== 'range' && 'hidden')}>
          <div className="flex items-center justify-between gap-2 border-b border-[var(--chat-divider)] pb-2">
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

          <div className="flex items-center justify-end gap-2 border-t border-[var(--chat-divider)] pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handlePickPreset('semua')}
              className="h-9 cursor-pointer rounded-xl border-input"
            >
              Reset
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

export default ChatDateFilter
