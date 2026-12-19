import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/hooks/useTheme'

// Pintasan Terang/Gelap di header desktop. Pilihan "Sistem" ada di halaman Akun.
function ThemeToggle({ className = '' }) {
  const { gelap, toggle } = useTheme()
  const label = gelap ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'
  const Icon = gelap ? Sun : Moon

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`grid h-10 w-10 place-items-center rounded-full border border-input bg-card text-muted-foreground transition-colors hover:text-foreground cursor-pointer ${className}`}
    >
      <Icon className="h-4 w-4" />
    </button>
  )
}

export default ThemeToggle
