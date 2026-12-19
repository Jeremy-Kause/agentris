import { CircleAlert, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatMediumDate } from '@/utils/date'
import { formatRupiah } from '@/utils/formatRupiah'

function SummaryRow({ label, value, tabular = false }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[var(--catatan-divider)] py-3 text-[15px]">
      <span className="text-muted-foreground">{label}</span>
      <span className={tabular ? 'font-bold tabular-nums text-foreground' : 'text-right font-bold text-foreground'}>
        {value}
      </span>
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
  validationMessage = '',
  onClear,
}) {
  return (
    <aside
      aria-label="Ringkasan"
      className="hidden h-fit flex-col gap-[18px] rounded-2xl border border-border bg-card p-[22px] lg:flex"
    >
      <h2 className="font-brand text-xl leading-7 font-extrabold text-foreground">
        Ringkasan
      </h2>

      <div className="border-t border-border">
        <SummaryRow label="Item" value={itemCount} tabular />
        <SummaryRow
          label="Tanggal"
          value={tanggal ? formatMediumDate(tanggal) : 'Pilih tanggal'}
        />
        <SummaryRow label="Kanal" value={kategori} />
      </div>

      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[15px] text-muted-foreground">Total</span>
        <span className="font-brand text-[26px] leading-8 font-extrabold tabular-nums text-foreground">
          {formatRupiah(totalBelanja)}
        </span>
      </div>

      {validationMessage && (
        <p
          role="alert"
          className="flex items-center gap-1.5 text-[13.5px] font-semibold text-[var(--catatan-danger)]"
        >
          <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
          <span>{validationMessage}</span>
        </p>
      )}

      <Button
        type="submit"
        disabled={itemCount === 0 || isSubmitting}
        className="h-[52px] w-full rounded-[14px] text-base font-semibold disabled:bg-[var(--catatan-disabled-bg)] disabled:text-[var(--catatan-disabled-fg)] disabled:opacity-100"
      >
        {isSubmitting ? 'Menyimpan...' : 'Simpan pengeluaran'}
      </Button>

      <button
        type="button"
        onClick={onClear}
        disabled={!hasAnyItemInput}
        className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Trash2 aria-hidden="true" className="size-4" />
        <span>Kosongkan</span>
      </button>
    </aside>
  )
}

export default ExpenseSummaryPanel
