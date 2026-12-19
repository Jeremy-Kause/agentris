import { X } from 'lucide-react'

function TransactionUndoToast({ transaction, onUndo, onClose }) {
  if (!transaction) return null
  const title = transaction.tipe === 'pemasukan' ? 'Nota dihapus' : 'Pengeluaran dihapus'

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-22 z-[70] flex justify-center sm:bottom-8">
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-auto flex items-center gap-3 rounded-[14px] bg-[var(--riwayat-toast)] py-2.5 pr-2.5 pl-4 text-[15px] text-white shadow-[0_8px_24px_rgba(31,26,23,0.28)]"
      >
        <span className="font-medium">{title}</span>
        <button
          type="button"
          onClick={onUndo}
          className="h-9 shrink-0 cursor-pointer rounded-[10px] border border-white/50 bg-transparent px-3.5 text-sm font-bold text-white transition-colors hover:bg-white/10"
        >
          Urungkan
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pemberitahuan"
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-[10px] text-white transition-colors hover:bg-white/10"
        >
          <X aria-hidden="true" className="size-[18px] stroke-[2.2]" />
        </button>
      </div>
    </div>
  )
}

export default TransactionUndoToast
