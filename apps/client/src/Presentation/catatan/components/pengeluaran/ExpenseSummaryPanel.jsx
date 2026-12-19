import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatMediumDate } from '@/utils/date'
import { formatRupiah } from '@/utils/formatRupiah'

function SummaryRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3 border-t border-border py-3 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-semibold text-foreground">{value}</span>
    </div>
  )
}

function ExpenseSummaryPanel({
  itemCount,
  tanggal,
  kategori,
  totalBelanja,
  hasAnyItemInput,
  isSubmitting,
  onClear,
}) {
  return (
    <aside className="hidden min-h-0 flex-col rounded-2xl border border-border bg-card p-5 shadow-xs lg:flex">
      <h2 className="font-brand text-xl font-bold text-foreground">Ringkasan</h2>
      <div className="mt-4">
        <SummaryRow label="Item" value={itemCount} />
        <SummaryRow label="Tanggal" value={tanggal ? formatMediumDate(tanggal) : 'Pilih tanggal'} />
        <SummaryRow label="Kanal" value={kategori} />
      </div>

      <div className="mt-auto pt-4">
        <div className="flex items-end justify-between gap-3 border-t border-border pt-4">
          <span className="font-semibold text-muted-foreground">Total</span>
          <span className="text-2xl font-extrabold tabular-nums text-foreground">
            {formatRupiah(totalBelanja)}
          </span>
        </div>
        <Button
          type="submit"
          disabled={itemCount === 0 || isSubmitting}
          className="mt-4 h-12 w-full rounded-xl text-base font-bold"
        >
          {isSubmitting ? 'Menyimpan...' : 'Simpan pengeluaran'}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={onClear}
          disabled={!hasAnyItemInput}
          className="mt-2 h-11 w-full rounded-xl text-sm font-semibold text-muted-foreground hover:text-destructive"
        >
          <Trash2 aria-hidden="true" className="size-4" />
          Kosongkan
        </Button>
      </div>
    </aside>
  )
}

export default ExpenseSummaryPanel
