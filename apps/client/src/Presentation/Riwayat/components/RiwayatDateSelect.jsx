import { CalendarDays } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatShortDate, getShiftedLocalDate, getTodayLocalDate } from '@/utils/date'

function RiwayatDateSelect({ id, value, onChange, label = 'Tanggal transaksi' }) {
  const today = getTodayLocalDate()
  const yesterday = getShiftedLocalDate(1)

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-foreground">{label}</p>
      <div className="grid grid-cols-[1fr_1fr_44px] gap-1 rounded-xl bg-secondary p-1">
        {[
          { label: 'Hari ini', value: today },
          { label: 'Kemarin', value: yesterday },
        ].map((option) => (
          <Button
            key={option.value}
            type="button"
            variant={value === option.value ? 'default' : 'ghost'}
            aria-pressed={value === option.value}
            onClick={() => onChange?.(option.value)}
            className="h-11 min-w-0 flex-col gap-0 rounded-lg px-1.5 leading-tight"
          >
            <span className="text-xs font-semibold">{option.label}</span>
            <span className="text-[11px] opacity-80">{formatShortDate(option.value)}</span>
          </Button>
        ))}
        <label htmlFor={id} className="relative grid size-11 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-card hover:text-foreground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
          <CalendarDays aria-hidden="true" className="size-5" />
          <input
            id={id}
            type="date"
            value={value}
            onChange={(event) => onChange?.(event.currentTarget.value)}
            aria-label="Pilih tanggal transaksi lainnya"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>
      </div>
      <p className="text-xs text-muted-foreground">{formatShortDate(value)}</p>
    </div>
  )
}

export default RiwayatDateSelect
