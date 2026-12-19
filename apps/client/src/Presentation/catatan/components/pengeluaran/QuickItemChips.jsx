import { Plus } from 'lucide-react'

function QuickItemChips({ items = [], onSelect, label = 'Pilih cepat' }) {
  if (items.length === 0) return null

  return (
    <div className="space-y-2">
      {label && (
        <p className="hidden text-sm font-semibold text-foreground sm:block">
          {label}
        </p>
      )}
      <div className="relative max-sm:-mx-4">
        <div
          role="group"
          aria-label={label}
          className="no-scrollbar flex gap-2 overflow-x-auto overscroll-x-contain max-sm:px-4 max-sm:pr-10 sm:flex-wrap sm:overflow-visible"
        >
          {items.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onSelect?.(item)}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-input bg-card px-3.5 text-sm font-semibold whitespace-nowrap text-foreground transition-colors hover:bg-secondary/60 sm:h-9"
            >
              <Plus aria-hidden="true" className="size-3.5 text-primary" />
              <span>{item}</span>
            </button>
          ))}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-r from-transparent to-background sm:hidden"
        />
      </div>
    </div>
  )
}

export default QuickItemChips
