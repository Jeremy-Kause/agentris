import { cn } from '@/lib/utils'

const OPTIONS = [
  { label: 'Semua', value: 'semua' },
  { label: 'Tersedia', value: 'tersedia' },
  { label: 'Habis', value: 'habis' },
]

function MenuStatusFilter({ value, counts, onChange }) {
  return (
    <div
      role="group"
      aria-label="Filter ketersediaan menu"
      className="inline-flex w-full rounded-2xl border border-[var(--menu-control)] bg-card p-1 sm:w-auto"
    >
      {OPTIONS.map((option) => {
        const isSelected = value === option.value

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange?.(option.value)}
            className={cn(
              'inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors sm:flex-none sm:px-4',
              isSelected
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
            )}
          >
            <span>{option.label}</span>
            <span
              className={cn(
                'min-w-6 rounded-full px-1.5 text-xs tabular-nums',
                isSelected
                  ? 'bg-white/20 text-primary-foreground'
                  : option.value === 'habis'
                    ? 'bg-[var(--menu-warning-soft)] text-[var(--menu-warning)]'
                    : 'bg-secondary text-foreground',
              )}
            >
              {counts?.[option.value] ?? 0}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export default MenuStatusFilter
