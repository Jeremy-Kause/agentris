import { ArrowDownLeft, ArrowUpRight, Pencil, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Modal from '@/components/common/Modal'
import { formatFullDate } from '@/utils/date'
import { formatRupiah } from '@/utils/formatRupiah'

function TransactionDetailSheet({ transaction, onClose, onEdit, onDelete }) {
  if (!transaction) return null

  const isIncome = transaction.tipe === 'pemasukan'
  const Icon = isIncome ? ArrowDownLeft : ArrowUpRight
  const channel = isIncome ? transaction.sumberPesanan : transaction.kategori
  const items = transaction.items ?? []

  return (
    <Modal labelledBy="transaction-detail-title" onClose={onClose} className="max-w-xl">
      <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <span className={`grid size-10 place-items-center rounded-full ${isIncome ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
            <Icon aria-hidden="true" className="size-5" />
          </span>
          <div>
            <p className={`text-xs font-bold uppercase tracking-wide ${isIncome ? 'text-emerald-700' : 'text-rose-700'}`}>
              {isIncome ? 'Pemasukan' : 'Pengeluaran'}
            </p>
            <h2 id="transaction-detail-title" className="font-brand text-lg font-bold text-foreground">
              Detail transaksi
            </h2>
          </div>
        </div>
        <Button type="button" variant="ghost" size="icon" onClick={onClose} aria-label="Tutup detail transaksi" className="size-11 rounded-full">
          <X aria-hidden="true" className="size-5" />
        </Button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
        <div>
          <h3 className="text-xl font-bold text-foreground">{transaction.namaItem}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {formatFullDate(transaction.tanggal)}{transaction.jam ? ` · ${transaction.jam.slice(0, 5)}` : ''} · {channel || 'Umum'}
          </p>
        </div>

        {isIncome && items.length > 0 && (
          <section aria-label="Rincian item nota" className="rounded-2xl border border-border bg-background px-4">
            <ul className="divide-y divide-border">
              {items.map((item, index) => (
                <li key={item.id || `${item.namaItem}-${index}`} className="flex items-start justify-between gap-4 py-3.5 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">{item.namaItem}</p>
                    <p className="mt-0.5 text-muted-foreground">{item.jumlah} porsi × {formatRupiah(item.hargaSatuan ?? (item.jumlah ? item.totalHarga / item.jumlah : item.totalHarga))}</p>
                  </div>
                  <p className="shrink-0 font-semibold tabular-nums text-foreground">
                    {formatRupiah(item.totalHarga ?? item.jumlah * item.hargaSatuan)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {!isIncome && transaction.keterangan && (
          <p className="rounded-xl bg-background px-4 py-3 text-sm text-muted-foreground">
            {transaction.keterangan}
          </p>
        )}

        <div className="flex items-center justify-between border-t border-border pt-4">
          <span className="font-semibold text-muted-foreground">Total</span>
          <span className={`text-xl font-extrabold tabular-nums ${isIncome ? 'text-emerald-700' : 'text-rose-700'}`}>
            {isIncome ? '+' : '−'}{formatRupiah(transaction.totalHarga)}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 border-t border-border px-5 py-3.5 sm:px-6">
        <Button type="button" variant="outline" onClick={() => onDelete?.(transaction)} className="h-11 rounded-xl px-3 text-destructive hover:bg-destructive/10 hover:text-destructive sm:px-4">
          <Trash2 aria-hidden="true" className="size-4" />
          Hapus
        </Button>
        <Button type="button" onClick={() => onEdit?.(transaction)} className="h-11 flex-1 rounded-xl font-bold">
          <Pencil aria-hidden="true" className="size-4" />
          {isIncome ? 'Ubah nota' : 'Ubah pengeluaran'}
        </Button>
      </div>
    </Modal>
  )
}

export default TransactionDetailSheet
