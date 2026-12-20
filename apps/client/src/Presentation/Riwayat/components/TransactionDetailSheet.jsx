import { ArrowDownLeft, ArrowUpRight, Pencil, Trash2, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatFullDate } from '@/utils/date'
import { formatRupiah } from '@/utils/formatRupiah'
import { getHistoryQuantity, getHistoryTime } from '../utils/transactionHistory'
import SheetDialog from '@/components/common/SheetDialog'

function TransactionDetailSheet({ transaction, onClose, onEdit, onDelete }) {
  if (!transaction) return null

  const isIncome = transaction.tipe === 'pemasukan'
  const Icon = isIncome ? ArrowDownLeft : ArrowUpRight
  const channel = (isIncome ? transaction.sumberPesanan : transaction.kategori) || 'Umum'
  const items = transaction.items ?? []
  const totalQty = getHistoryQuantity(transaction)
  const time = getHistoryTime(transaction)
  const removeLabel = isIncome ? 'Hapus nota' : 'Hapus pengeluaran'

  return (
    <SheetDialog
      labelledBy="transaction-detail-title"
      onClose={onClose}
      className="riwayat-dialog sm:max-w-[480px]"
    >
      <div className="flex justify-center pt-2.5 pb-0.5 sm:hidden">
        <span aria-hidden="true" className="h-1 w-10 rounded-full bg-[#c9c2bb]" />
      </div>

      <div className="flex shrink-0 flex-col gap-3 px-5 pt-2 pb-2 sm:gap-4 sm:p-6 sm:pb-0">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-1 flex-wrap items-center gap-2 pt-1.5 sm:pt-0">
            <span
              className={cn(
                'inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[13px] font-bold',
                isIncome
                  ? 'bg-[var(--riwayat-in-soft)] text-[var(--riwayat-in)]'
                  : 'bg-[var(--riwayat-out-soft)] text-[var(--riwayat-out)]',
              )}
            >
              <Icon aria-hidden="true" className="size-3.5 stroke-[2.6]" />
              {isIncome ? 'Pemasukan' : 'Pengeluaran'}
            </span>
            <span className="ml-auto hidden text-[13.5px] text-muted-foreground sm:inline">
              {channel}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="-mr-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:-my-2 sm:-mr-3"
          >
            <X aria-hidden="true" className="size-[22px] stroke-[2.2] sm:size-5" />
          </button>
        </div>

        <div className="flex flex-col gap-0.5">
          <h2
            id="transaction-detail-title"
            className="font-brand text-xl leading-7 font-extrabold text-foreground"
          >
            {isIncome ? 'Nota penjualan' : 'Belanja'}
          </h2>
          <p className="text-sm text-muted-foreground tabular-nums">
            {formatFullDate(transaction.tanggal)}
            {time !== '—' ? ` · ${time}` : ''}
            <span className="sm:hidden"> · {channel}</span>
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto px-5 pt-2 pb-4 sm:gap-[18px] sm:px-6 sm:pt-4 sm:pb-0">
        {items.length > 0 && (
          <ul className="flex flex-col border-t border-border">
            {items.map((item, index) => {
              const qty = Number(item.jumlah || 1)
              const unitPrice =
                item.hargaSatuan ?? (qty > 0 ? item.totalHarga / qty : item.totalHarga)
              const lineTotal = item.totalHarga ?? qty * unitPrice
              return (
                <li
                  key={item.id || `${item.namaItem}-${index}`}
                  className="flex min-h-16 items-center gap-3 border-b border-[var(--riwayat-divider)] py-3"
                >
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="text-[15px] font-semibold text-foreground">
                      {item.namaItem}
                    </span>
                    <span className="text-[13.5px] text-muted-foreground tabular-nums">
                      {qty} × {formatRupiah(unitPrice)}
                    </span>
                  </div>
                  <span className="shrink-0 text-[15px] font-bold text-foreground tabular-nums">
                    {formatRupiah(lineTotal)}
                  </span>
                </li>
              )
            })}
          </ul>
        )}

        {!isIncome && transaction.keterangan && (
          <p className="rounded-xl bg-background px-3.5 py-2.5 text-sm text-muted-foreground">
            {transaction.keterangan}
          </p>
        )}

        <div className="flex items-baseline justify-between gap-3">
          <span className="text-[15px] text-muted-foreground">
            Total
            {isIncome && <span className="sm:hidden"> · {totalQty} porsi</span>}
          </span>
          <span className="font-brand text-[26px] leading-8 font-extrabold text-foreground tabular-nums">
            {formatRupiah(transaction.totalHarga)}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 flex-col gap-1 border-t border-border px-5 pt-3 pb-5 sm:gap-1.5 sm:border-0 sm:px-6 sm:pt-4 sm:pb-6">
        <button
          type="button"
          onClick={() => onEdit?.(transaction)}
          className="inline-flex h-[52px] cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-primary text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Pencil aria-hidden="true" className="size-[18px] stroke-[2.2]" />
          <span className="sm:hidden">{isIncome ? 'Ubah nota' : 'Ubah pengeluaran'}</span>
          <span className="hidden sm:inline">Ubah</span>
        </button>

        <button
          type="button"
          onClick={() => onDelete?.(transaction)}
          className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-transparent text-[15px] font-semibold text-[var(--riwayat-danger)] transition-colors hover:bg-[var(--riwayat-out-soft)]"
        >
          <Trash2 aria-hidden="true" className="size-[18px] stroke-[2.2]" />
          <span>{removeLabel}</span>
        </button>
      </div>
    </SheetDialog>
  )
}

export default TransactionDetailSheet
