import { ArrowRight, NotebookPen } from 'lucide-react'
import { cn } from '@/lib/utils'

function ChatSuggestions({
  items = [],
  onSelect,
  variant = 'chips',
  className = '',
}) {
  if (items.length === 0) return null

  if (variant === 'list') {
    return (
      <div
        role="group"
        aria-label="Saran pesan"
        className={cn('flex w-full flex-col gap-2', className)}
      >
        {items.map((suggestion) => {
          const item =
            typeof suggestion === 'string'
              ? { label: suggestion, text: suggestion, kind: 'read' }
              : suggestion
          const Icon = item.kind === 'write' ? NotebookPen : ArrowRight

          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelect?.(item)}
              className="flex h-[52px] w-full cursor-pointer items-center gap-3 rounded-[14px] border border-input bg-card px-4 text-left text-[15px] font-semibold text-foreground transition-colors hover:bg-secondary/60"
            >
              <Icon aria-hidden="true" className="size-[18px] shrink-0 text-primary" />
              <span className="truncate">{item.label}</span>
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <div
      role="group"
      aria-label="Saran pesan"
      className={cn(
        'no-scrollbar flex gap-2 overflow-x-auto overscroll-x-contain max-sm:-mx-4 max-sm:px-4',
        className,
      )}
    >
      {items.map((suggestion) => {
        const item =
          typeof suggestion === 'string'
            ? { label: suggestion, text: suggestion, kind: 'read' }
            : suggestion
        const Icon = item.kind === 'write' ? NotebookPen : ArrowRight

        return (
          <button
            key={item.label}
            type="button"
            onClick={() => onSelect?.(item)}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-input bg-card px-3.5 text-sm font-semibold whitespace-nowrap text-foreground transition-colors hover:bg-secondary/60 pointer-coarse:h-11 pointer-coarse:px-4"
          >
            <Icon aria-hidden="true" className="size-[15px] shrink-0 text-primary" />
            <span>{item.label}</span>
          </button>
        )
      })}
    </div>
  )
}

export default ChatSuggestions
