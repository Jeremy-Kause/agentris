import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'

const MODES = [
  { value: 'pemasukan', label: 'Pemasukan', icon: ArrowDownLeft },
  { value: 'pengeluaran', label: 'Pengeluaran', icon: ArrowUpRight },
]

function CatatanModeTabs({ value, onChange, className = '' }) {
  return (
    <div
      role="tablist"
      aria-label="Jenis catatan"
      className={cn(
        'grid w-full grid-cols-2 gap-1 rounded-[14px] bg-secondary p-1 sm:inline-flex sm:w-auto',
        className,
      )}
    >
      {MODES.map(({ value: mode, label, icon: Icon }) => {
        const isActive = value === mode

        return (
          <button
            key={mode}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange?.(mode)}
            className={cn(
              'inline-flex h-11 min-w-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] px-4 text-[15px] font-semibold whitespace-nowrap transition-colors sm:px-5',
              isActive
                ? 'bg-primary text-primary-foreground'
                : 'text-secondary-foreground hover:text-foreground',
            )}
          >
            <Icon aria-hidden="true" className="size-[18px] shrink-0" />
            <span>{label}</span>
          </button>
        )
      })}
    </div>
  )
}

export default CatatanModeTabs
