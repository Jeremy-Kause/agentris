import { useState } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { ArchiveX, AlertTriangle, Trash2 } from 'lucide-react'
import SheetDialog from '@/components/common/SheetDialog'

function DeleteMenuDialog({ menu, onCancel, onDeactivateInstead, onConfirm }) {
  const [isBusy, setIsBusy] = useState(false)

  if (!menu) return null

  const isCurrentlyAvailable = menu.aktif !== false
  const runAction = async (action) => {
    if (isBusy) return
    setIsBusy(true)
    await action?.(menu)
    setIsBusy(false)
  }

  return (
    <SheetDialog
      labelledBy="delete-menu-title"
      variant="dialog"
      onClose={onCancel}
      className="menu-dialog menu-delete-dialog"
    >
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[var(--menu-danger-soft)] text-[var(--menu-danger)]">
          <AlertTriangle aria-hidden="true" className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <Dialog.Title
            id="delete-menu-title"
            className="font-brand text-xl font-bold text-foreground"
          >
            Hapus {menu.name}?
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Menu ini akan hilang dari katalog dan pilihan di halaman Catat. Jika
            pernah terjual, sistem menandainya Habis agar riwayat tetap utuh.
            Penghapusan permanen tidak bisa dibatalkan.
          </Dialog.Description>
        </div>
      </div>

      {isCurrentlyAvailable && (
        <div className="mt-5 rounded-2xl border border-border bg-background/70 p-4">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Ingin menyembunyikannya sementara? Tandai menu ini Habis dan
            pertahankan di katalog.
          </p>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => runAction(onDeactivateInstead)}
            className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-wait disabled:opacity-60"
          >
            <ArchiveX aria-hidden="true" className="h-4 w-4" />
            Tandai Habis saja
          </button>
        </div>
      )}

      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Dialog.Close
          type="button"
          disabled={isBusy}
          className="min-h-11 rounded-xl border border-[var(--menu-control)] bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-secondary disabled:cursor-wait disabled:opacity-60"
        >
          Kembali
        </Dialog.Close>
        <button
          type="button"
          disabled={isBusy}
          onClick={() => runAction(onConfirm)}
          aria-label={'Hapus menu ' + menu.name}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-destructive px-4 text-sm font-semibold text-destructive-foreground transition-colors hover:bg-destructive/90 disabled:cursor-wait disabled:opacity-60"
        >
          <Trash2 aria-hidden="true" className="h-4 w-4" />
          {isBusy ? 'Memproses…' : 'Hapus permanen'}
        </button>
      </div>
    </SheetDialog>
  )
}

export default DeleteMenuDialog
