import { cn } from '@/lib/utils'

function MenuCategoryFilters({
  categories = [],
  counts = {},
  value,
  onChange,
}) {
  const showScrollHint = categories.length > 4

  return (
    <div className="flex min-h-11 items-center">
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
                  'inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-sm font-medium whitespace-nowrap transition-colors',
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
    </div>
  )
}

export default MenuCategoryFilters
