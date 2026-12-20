import { cn } from '@/lib/utils'
import { CHANNELS } from '@/utils/channels'

// Memilih satu nilai form, jadi semantiknya radiogroup (bukan tablist).
function ChannelSegments({
  value,
  onChange,
  label = 'Pilih kanal transaksi',
  className = '',
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn('grid grid-cols-3 gap-1 rounded-xl bg-secondary p-1', className)}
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
              'h-11 min-w-0 cursor-pointer rounded-[9px] px-2 text-sm font-semibold whitespace-nowrap transition-colors lg:h-10',
              isActive
                ? 'bg-primary text-primary-foreground'
                : 'text-secondary-foreground hover:text-foreground',
            )}
          >
            {channel}
          </button>
        )
      })}
    </div>
  )
}

export default ChannelSegments
