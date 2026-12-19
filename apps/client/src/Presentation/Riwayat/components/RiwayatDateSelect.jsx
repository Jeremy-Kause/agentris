import { CalendarDays } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatShortDate, getShiftedLocalDate, getTodayLocalDate } from '@/utils/date'

function RiwayatDateSelect({ id, value, onChange, label = 'Tanggal' }) {
  const today = getTodayLocalDate()
  const yesterday = getShiftedLocalDate(1)
  const isCustomDate = Boolean(value) && value !== today && value !== yesterday

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold text-foreground">{label}</span>
      <div
        role="tablist"
        aria-label="Tanggal transaksi"
        className="grid grid-cols-[1fr_1fr_44px] gap-1 rounded-xl bg-secondary p-1"
      >
        {[
          { label: 'Hari ini', value: today },
          { label: 'Kemarin', value: yesterday },
        ].map((option) => {
          const active = value === option.value
          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange?.(option.value)}
              className={cn(
                'h-11 min-w-0 cursor-pointer truncate rounded-[9px] px-2 text-[14.5px] font-semibold transition-colors',
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-transparent text-secondary-foreground hover:text-foreground',
              )}
            >
              {active ? `${option.label} · ${formatShortDate(option.value)}` : option.label}
            </button>
          )
        })}

        <label
          htmlFor={id}
          className={cn(
            'relative grid size-11 cursor-pointer place-items-center rounded-[9px] transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--ring)]',
            isCustomDate
              ? 'bg-primary text-primary-foreground'
              : 'text-secondary-foreground hover:bg-card hover:text-foreground',
          )}
        >
          <CalendarDays aria-hidden="true" className="size-5 stroke-[2]" />
          <input
            id={id}
            type="date"
            value={value}
            onChange={(event) => onChange?.(event.currentTarget.value)}
            aria-label="Pilih tanggal lain"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>
      </div>
      {isCustomDate && (
        <span className="text-xs font-medium text-muted-foreground tabular-nums">
          {formatShortDate(value)}
        </span>
      )}
    </div>
  )
}

export default RiwayatDateSelect
