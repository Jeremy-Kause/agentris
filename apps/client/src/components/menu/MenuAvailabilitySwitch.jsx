import { Switch } from '@base-ui/react/switch'
import { cn } from '@/lib/utils'

function MenuAvailabilitySwitch({ menu, checked, disabled = false, onChange }) {
  return (
    <div className="flex items-center gap-2">
      <span className="inline-flex min-h-11 min-w-11 items-center justify-center">
        <Switch.Root
          checked={checked}
          disabled={disabled}
          aria-label={`Ketersediaan ${menu.name}`}
          onCheckedChange={(nextChecked) => onChange?.(nextChecked)}
          className={cn(
            'touch-target relative inline-flex h-8 w-[52px] shrink-0 items-center rounded-full p-1 transition-colors',
            'bg-[var(--menu-switch-off)] data-checked:bg-[var(--menu-success)] disabled:cursor-wait disabled:opacity-70',
          )}
        >
          <Switch.Thumb className="block h-6 w-6 translate-x-0 rounded-full bg-white shadow-sm transition-transform data-checked:translate-x-5" />
        </Switch.Root>
      </span>

      <span
        className={cn(
          'min-w-[4.5rem] text-sm font-semibold',
          checked
            ? 'text-[var(--menu-success)]'
            : 'text-[var(--menu-warning)]',
        )}
      >
        {disabled ? 'Menyimpan…' : checked ? 'Tersedia' : 'Habis'}
      </span>
    </div>
  )
}

export default MenuAvailabilitySwitch
