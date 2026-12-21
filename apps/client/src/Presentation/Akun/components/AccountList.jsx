import { AlertCircle, RotateCw } from 'lucide-react'
import EmptyState from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { getInitials } from '@/utils/user'

const ROLE_LABELS = {
  owner: 'Pemilik',
  staff: 'Staf',
}

const formatJoined = (createdAt) =>
  createdAt
    ? `Sejak ${new Date(createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}`
    : ''

function AccountList({ users = [], loading = false, error = null, currentUserId, onRetry }) {
  if (loading) {
    return (
      <ul
        aria-busy="true"
        aria-label="Memuat daftar akun"
        className="divide-y divide-border rounded-2xl border border-border bg-card"
      >
        {[0, 1, 2].map((i) => (
          <li key={i} className="flex animate-pulse items-center gap-3 px-4 py-3.5 sm:px-5">
            <span className="size-10 shrink-0 rounded-full bg-secondary" />
            <div className="flex-1 space-y-2">
              <span className="block h-3.5 w-1/3 rounded bg-secondary" />
              <span className="block h-3 w-1/2 rounded bg-secondary" />
            </div>
            <span className="h-6 w-16 rounded-full bg-secondary" />
          </li>
        ))}
      </ul>
    )
  }

  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card px-4 py-8 text-center"
      >
        <AlertCircle className="size-6 text-destructive" />
        <div>
          <p className="font-semibold text-foreground">Daftar akun belum bisa dimuat</p>
          <p className="text-sm text-muted-foreground">{error}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={onRetry}
          className="h-11 gap-2 rounded-xl bg-card px-5 text-base font-semibold cursor-pointer"
        >
          <RotateCw className="size-4" />
          Coba lagi
        </Button>
      </div>
    )
  }

  if (users.length === 0) {
    return <EmptyState message="Belum ada akun." className="rounded-2xl border border-border bg-card" />
  }

  return (
    <ul
      aria-label="Daftar akun"
      className="divide-y divide-border rounded-2xl border border-border bg-card shadow-xs"
    >
      {users.map((account) => {
        const isOwner = account.role === 'owner'

        return (
          <li key={account.id} className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
            <span
              aria-hidden="true"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-secondary text-sm font-semibold text-foreground select-none"
            >
              {account.initials || getInitials(account.nama)}
            </span>

            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-foreground">
                {account.nama}
                {account.id === currentUserId && (
                  <span className="font-normal text-muted-foreground"> (kamu)</span>
                )}
              </p>
              <p className="truncate text-sm text-muted-foreground">{account.email}</p>
            </div>

            <span className="hidden w-32 shrink-0 text-sm text-muted-foreground sm:block">
              {formatJoined(account.createdAt)}
            </span>

            <span
              className={cn(
                // Lebar tetap di layar lebar supaya kolom tanggal tidak bergeser antar baris.
                'shrink-0 rounded-full px-2.5 py-1 text-center text-xs font-semibold sm:min-w-18',
                isOwner ? 'bg-primary text-primary-foreground' : 'bg-secondary text-foreground',
              )}
            >
              {ROLE_LABELS[account.role] ?? account.role}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

export default AccountList
