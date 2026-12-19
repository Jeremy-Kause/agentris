function QuickItemChips({ items = [], onSelect, label = 'Item cepat' }) {
  if (items.length === 0) return null

  return (
    <div className="space-y-2">
      {label && <p className="text-sm font-medium text-muted-foreground">{label}</p>}
      <div role="group" aria-label={label} className="no-scrollbar flex gap-2 overflow-x-auto overscroll-x-contain sm:flex-wrap sm:overflow-visible">
        {items.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onSelect?.(item)}
            className="min-h-10 shrink-0 rounded-full border border-border bg-card px-4 py-1.5 text-sm font-medium whitespace-nowrap text-foreground transition-colors hover:border-foreground/40 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  )
}

export default QuickItemChips
