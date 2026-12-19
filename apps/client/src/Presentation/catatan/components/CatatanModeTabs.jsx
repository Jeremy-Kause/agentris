import { TrendingDown, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'

const MODES = [
  { value: 'pemasukan', label: 'Pemasukan', icon: TrendingUp },
  { value: 'pengeluaran', label: 'Pengeluaran', icon: TrendingDown },
]

function CatatanModeTabs({ value, onChange, className = '' }) {
  return (
    <div
      role="group"
      aria-label="Jenis catatan"
      className={`grid w-full grid-cols-2 gap-1 rounded-xl border border-border bg-secondary p-1 sm:w-auto sm:min-w-72 ${className}`}
    >
      {MODES.map(({ value: mode, label, icon: Icon }) => {
        const isActive = value === mode

        return (
          <Button
            key={mode}
            type="button"
            variant={isActive ? 'default' : 'ghost'}
            aria-pressed={isActive}
            onClick={() => onChange?.(mode)}
            className="h-10 min-w-0 gap-2 rounded-lg px-3 text-sm sm:px-4"
          >
            <Icon aria-hidden="true" className="size-4 shrink-0" />
            <span>{label}</span>
          </Button>
        )
      })}
    </div>
  )
}

export default CatatanModeTabs
