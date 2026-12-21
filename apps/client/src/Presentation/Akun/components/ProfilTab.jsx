import { useState } from 'react'
import { BookOpen, KeyRound, Loader2, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { getInitials } from '@/utils/user'

const ROLE_INFO = {
  owner: { label: 'Pemilik', desc: 'Pemilik bisa mencatat, mengelola menu, dan menambah akun staf.' },
  staff: {
    label: 'Staf',
    desc: 'Staf bisa mencatat transaksi dan melihat riwayat, tetapi tidak bisa mengelola menu atau akun.',
  },
}

const CARD = 'rounded-2xl border border-border bg-card p-4 sm:p-6'
const OUTLINE_BUTTON = 'gap-2 rounded-xl bg-card font-semibold cursor-pointer'

function ProfilTab({ user, logout, onChangePassword, onOpenGuide }) {
  const [loggingOut, setLoggingOut] = useState(false)
  const nama = user?.nama ?? 'Pengguna'
  const role = ROLE_INFO[user?.role] ?? ROLE_INFO.staff

  const handleLogout = async () => {
    setLoggingOut(true)
    await logout()
  }

  return (
    <div className="grid gap-4 sm:gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-start">
      <section aria-labelledby="profil-nama" className={cn(CARD, 'flex flex-col gap-4')}>
        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className="grid size-14 shrink-0 place-items-center rounded-full bg-primary text-lg font-semibold text-primary-foreground select-none"
          >
            {user?.initials || getInitials(nama)}
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="profil-nama" className="truncate text-xl font-bold text-foreground">
              {nama}
            </h2>
            <p className="truncate text-sm text-muted-foreground">{user?.email}</p>
          </div>
        </div>

        <dl className="divide-y divide-border border-t border-border text-base">
          <div className="grid grid-cols-[6rem_1fr] gap-3 py-3">
            <dt className="text-sm text-muted-foreground">Peran</dt>
            <dd>
              <p className="font-semibold text-foreground">{role.label}</p>
              <p className="text-sm text-muted-foreground">{role.desc}</p>
            </dd>
          </div>
          <div className="grid grid-cols-[6rem_1fr] items-center gap-3 py-3">
            <dt className="text-sm text-muted-foreground">Password</dt>
            <dd className="flex items-center justify-between gap-3">
              <span aria-hidden="true" className="hidden tracking-widest sm:inline">
                ••••••••
              </span>
              <Button
                type="button"
                variant="outline"
                onClick={onChangePassword}
                className={cn(OUTLINE_BUTTON, 'h-11 px-4 max-sm:w-full')}
              >
                <KeyRound className="size-4" />
                Ganti password
              </Button>
            </dd>
          </div>
        </dl>

        <Button
          type="button"
          variant="outline"
          onClick={handleLogout}
          disabled={loggingOut}
          className={cn(OUTLINE_BUTTON, 'h-12 w-full px-5 text-base sm:w-auto sm:self-start')}
        >
          {loggingOut ? <Loader2 className="size-4 animate-spin" /> : <LogOut className="size-4" />}
          {loggingOut ? 'Keluar...' : 'Keluar'}
        </Button>
      </section>

      <section aria-labelledby="bantuan" className={cn(CARD, 'flex flex-wrap items-center gap-4')}>
        <BookOpen className="size-6 shrink-0 text-muted-foreground" />
        <div className="min-w-0 flex-1">
          <h2 id="bantuan" className="text-base font-bold text-foreground">
            Butuh bantuan?
          </h2>
          <p className="text-sm text-muted-foreground">
            Cara mencatat, membaca dasbor, dan mengatasi masalah.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={onOpenGuide}
          className={cn(OUTLINE_BUTTON, 'h-11 px-4 max-sm:w-full')}
        >
          Buka Panduan
        </Button>
      </section>
    </div>
  )
}

export default ProfilTab
