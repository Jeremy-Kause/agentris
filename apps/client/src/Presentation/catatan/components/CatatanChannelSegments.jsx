import { cn } from '@/lib/utils'
import { CHANNELS } from '@/utils/channels'

function CatatanChannelSegments({
  value,
  onChange,
  label = 'Pilih kanal transaksi',
  className = '',
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        'grid grid-cols-3 gap-1 rounded-xl bg-secondary p-1',
        className,
      )}
    >
      {CHANNELS.map((channel) => {
        const isActive = value === channel
        return (
          <button
            key={channel}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange?.(channel)}
            className={cn(
              'min-h-11 rounded-lg px-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              isActive
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {channel}
          </button>
        )
      })}
    </div>
  )
}

export default CatatanChannelSegments
