import { CHANNELS } from '@/utils/channels'

function RiwayatChannelSegments({ value, onChange, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-3 gap-1 rounded-xl bg-secondary p-1">
      {CHANNELS.map((channel) => (
        <button
          key={channel}
          type="button"
          role="radio"
          aria-checked={value === channel}
          onClick={() => onChange?.(channel)}
          className={`min-h-11 rounded-lg px-2 text-sm font-semibold transition-colors ${value === channel ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
        >
          {channel}
        </button>
      ))}
    </div>
  )
}

export default RiwayatChannelSegments
