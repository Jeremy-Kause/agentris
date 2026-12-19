import { CircleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatRupiah } from '@/utils/formatRupiah'

function ExpenseFormFooter({
  filledItemCount,
  totalBelanja,
  isSubmitting = false,
  validationMessage = '',
}) {
  return (
    <div className="border-t border-border bg-card px-4 py-3 sm:px-6 lg:rounded-2xl lg:border lg:px-5 lg:py-4">
      {validationMessage && (
        <p
          role="alert"
          className="mb-2.5 flex items-center gap-1.5 text-[13.5px] font-semibold text-[var(--catatan-danger)]"
        >
          <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
          <span>{validationMessage}</span>
        </p>
      )}
      <div className="flex items-center gap-3">
        <div className="min-w-0 shrink-0 leading-tight">
          <p className="text-[13px] text-muted-foreground">
            Total · {filledItemCount} item
          </p>
          <p className="font-brand text-xl font-extrabold tabular-nums text-foreground">
            {formatRupiah(totalBelanja)}
          </p>
        </div>

        <Button
          type="submit"
          disabled={filledItemCount === 0 || isSubmitting}
          className="h-12 min-w-0 flex-1 rounded-xl px-4 text-[15px] font-semibold disabled:bg-[var(--catatan-disabled-bg)] disabled:text-[var(--catatan-disabled-fg)] disabled:opacity-100"
        >
          {isSubmitting ? 'Menyimpan...' : 'Simpan pengeluaran'}
        </Button>
      </div>
    </div>
  )
}

export default ExpenseFormFooter
