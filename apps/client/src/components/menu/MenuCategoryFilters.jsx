import { RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'

function MenuCategoryFilters({
  categories = [],
  counts = {},
  value,
  onChange,
  hasActiveFilters = false,
  onReset,
}) {
  const showScrollHint = categories.length > 4

  return (
    <div className="flex min-h-11 items-center gap-2">
      <div className="relative min-w-0 flex-1">
        <div
          role="group"
          aria-label="Filter kategori menu"
          className="menu-category-scroll no-scrollbar flex items-center gap-2 overflow-x-auto overscroll-x-contain py-1 sm:flex-wrap sm:overflow-visible"
        >
          {categories.map((category) => {
            const categoryValue = category
            const label = category === 'Semua' ? 'Semua kategori' : category
            const isSelected = value === categoryValue

            return (
              <button
                key={categoryValue}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onChange?.(categoryValue)}
                className={cn(
                  'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm font-medium whitespace-nowrap transition-colors',
                  isSelected
                    ? 'border-primary bg-[var(--menu-selected)] text-primary'
                    : 'border-[var(--menu-control)] bg-card text-foreground hover:bg-secondary',
                )}
              >
                <span>{label}</span>
                <span className="text-xs tabular-nums text-muted-foreground">
                  {counts[categoryValue] ?? 0}
                </span>
              </button>
            )
          })}
        </div>

        {showScrollHint && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-background to-transparent sm:hidden"
          />
        )}
      </div>

      <button
        type="button"
        aria-hidden={!hasActiveFilters}
        tabIndex={hasActiveFilters ? 0 : -1}
        disabled={!hasActiveFilters}
        onClick={onReset}
        className={cn(
          'inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:cursor-default',
          !hasActiveFilters && 'invisible',
        )}
      >
        <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
        Reset
      </button>
    </div>
  )
}

export default MenuCategoryFilters
