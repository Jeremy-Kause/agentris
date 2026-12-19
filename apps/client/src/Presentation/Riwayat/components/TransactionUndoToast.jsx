import { Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

function TransactionUndoToast({ transaction, onUndo }) {
  if (!transaction) return null
  const title = transaction.tipe === 'pemasukan' ? 'Nota dihapus' : 'Pengeluaran dihapus'

  return (
    <div className="fixed inset-x-4 bottom-22 z-50 mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-[#2f1b12] px-4 py-3 text-white shadow-xl sm:bottom-6">
      <p role="status" className="min-w-0 flex-1 truncate text-sm font-semibold">{title}</p>
      <Button type="button" variant="ghost" onClick={onUndo} className="h-10 shrink-0 rounded-lg px-3 text-sm font-bold text-white hover:bg-white/10 hover:text-white">
        <Undo2 aria-hidden="true" className="size-4" />
        Urungkan
      </Button>
    </div>
  )
}

export default TransactionUndoToast
