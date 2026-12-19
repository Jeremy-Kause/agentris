import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from '@/hooks/useTheme'

const OPTIONS = [
  { id: 'terang', label: 'Terang', icon: Sun, preview: 'bg-[#F3F2F0]' },
  { id: 'gelap', label: 'Gelap', icon: Moon, preview: 'bg-[#14100D]' },
  {
    id: 'sistem',
    label: 'Sistem',
    icon: Monitor,
    preview: 'bg-[linear-gradient(135deg,#F3F2F0_50%,#14100D_50%)]',
  },
]

// Radio asli: panah kiri/kanan dan fokus keyboard ditangani browser.
function ThemeChooser() {
  const { tema, setTema } = useTheme()

  return (
    <div role="radiogroup" aria-label="Tema tampilan" className="grid grid-cols-3 gap-2.5">
      {OPTIONS.map(({ id, label, icon: Icon, preview }) => (
        <label
          key={id}
          className="flex cursor-pointer flex-col gap-2 rounded-2xl border border-input bg-card p-2 has-checked:border-2 has-checked:border-foreground has-checked:bg-secondary has-focus-visible:ring-2 has-focus-visible:ring-ring"
        >
          <input
            type="radio"
            name="tema"
            value={id}
            checked={tema === id}
            onChange={() => setTema(id)}
            className="sr-only"
          />
          <span className={`block h-14 rounded-lg border border-border ${preview}`} />
          <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <Icon className="size-4 text-muted-foreground" />
            {label}
          </span>
        </label>
      ))}
    </div>
  )
}

export default ThemeChooser
