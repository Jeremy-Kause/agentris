import { Info, UserPlus } from 'lucide-react'
import AccountList from '@/Presentation/Akun/components/AccountList'

function StafTab({ users, loading, error, reload, currentUserId, onAdd }) {
  return (
    <div className="flex max-w-4xl flex-col gap-4">
      <div className="flex items-start gap-2.5 rounded-xl bg-secondary px-4 py-3 text-sm text-foreground sm:text-base">
        <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground sm:size-5" />
        <p>
          Hanya akun di daftar ini yang bisa masuk. Staf bisa mencatat transaksi, tetapi tidak bisa
          mengelola menu atau akun.
        </p>
      </div>

      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-foreground sm:text-xl">
          Akun yang bisa masuk
          {!loading && !error && (
            <span className="text-base font-semibold text-muted-foreground"> · {users.length}</span>
          )}
        </h2>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 pointer-coarse:min-h-11 cursor-pointer"
        >
          <UserPlus className="size-4" />
          <span>Tambah akun staf</span>
        </button>
      </div>

      <AccountList
        users={users}
        loading={loading}
        error={error}
        onRetry={reload}
        currentUserId={currentUserId}
      />
    </div>
  )
}

export default StafTab
