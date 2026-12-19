import { useState } from 'react'
import { BookOpen, KeyRound, Loader2, LogOut } from 'lucide-react'
import ThemeChooser from '@/components/common/ThemeChooser'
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
const OUTLINE_BUTTON =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-input bg-card px-5 text-base font-semibold text-foreground transition-colors hover:bg-secondary disabled:opacity-60 cursor-pointer'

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
              <button
                type="button"
                onClick={onChangePassword}
                className={cn(OUTLINE_BUTTON, 'h-11 px-4 text-sm whitespace-nowrap max-sm:w-full')}
              >
                <KeyRound className="size-4" />
                Ganti password
              </button>
            </dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className={cn(OUTLINE_BUTTON, 'h-12 w-full sm:w-auto sm:self-start')}
        >
          {loggingOut ? <Loader2 className="size-4 animate-spin" /> : <LogOut className="size-4" />}
          {loggingOut ? 'Keluar...' : 'Keluar'}
        </button>
      </section>

      <div className="flex flex-col gap-4 sm:gap-6">
        <section aria-labelledby="tampilan" className={cn(CARD, 'flex flex-col gap-3')}>
          <div>
            <h2 id="tampilan" className="text-lg font-bold text-foreground">
              Tampilan
            </h2>
            <p className="text-sm text-muted-foreground">Pilih tema yang nyaman di matamu.</p>
          </div>
          <ThemeChooser />
        </section>

        <section aria-labelledby="bantuan" className={cn(CARD, 'flex items-center gap-4')}>
          <BookOpen className="size-6 shrink-0 text-muted-foreground" />
          <div className="min-w-0 flex-1">
            <h2 id="bantuan" className="text-base font-bold text-foreground">
              Butuh bantuan?
            </h2>
            <p className="text-sm text-muted-foreground">
              Cara mencatat, membaca dasbor, dan mengatasi masalah.
            </p>
          </div>
          <button type="button" onClick={onOpenGuide} className={cn(OUTLINE_BUTTON, 'h-11 px-4 text-sm')}>
            Buka Panduan
          </button>
        </section>
      </div>
    </div>
  )
}

export default ProfilTab
