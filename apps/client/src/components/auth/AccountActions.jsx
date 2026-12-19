import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Loader2, LogOut } from 'lucide-react'
import ThemeToggle from '@/components/common/ThemeToggle'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'
import { getInitials } from '@/utils/user'

const AVATAR_CLASS =
  'grid h-10 w-10 place-items-center pointer-coarse:h-11 pointer-coarse:w-11 rounded-full bg-primary text-sm font-semibold text-primary-foreground select-none'

function AccountActions() {
  const { user, logout } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)

  const nama = user?.nama ?? 'Pengguna'
  const initials = user?.initials || getInitials(nama)

  const handleLogout = async () => {
    setLoggingOut(true)
    await logout()
  }

  return (
    <div className="flex items-center gap-2">
      <ThemeToggle className="hidden md:grid" />

      <NavLink
        to="/akun"
        aria-label={`Akun saya (${nama})`}
        title="Akun saya"
        className={({ isActive }) =>
          cn(AVATAR_CLASS, 'transition-opacity hover:opacity-85', isActive && 'ring-2 ring-primary ring-offset-2 ring-offset-background')
        }
      >
        {initials}
      </NavLink>

      <button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        aria-label="Keluar"
        title="Keluar"
        className="hidden md:grid h-10 w-10 place-items-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-foreground disabled:opacity-60 cursor-pointer"
      >
        {loggingOut ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <LogOut className="h-4 w-4" />
        )}
      </button>
    </div>
  )
}

export default AccountActions
