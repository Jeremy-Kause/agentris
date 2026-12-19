import { Button } from '@/components/ui/button'
import { formatRupiah } from '@/utils/formatRupiah'

function ExpenseFormFooter({
  filledItemCount,
  totalBelanja,
  isSubmitting = false,
  validationMessage = '',
}) {
  return (
    <div className="mt-auto shrink-0 border-t border-border pt-3 sm:pt-4">
      {validationMessage && (
        <p
          role="alert"
          className="mb-3 rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-sm font-medium text-destructive"
        >
          {validationMessage}
        </p>
      )}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-muted-foreground sm:text-sm">
            Total · {filledItemCount} item
          </p>
          <p className="truncate text-lg font-bold text-foreground tabular-nums sm:text-2xl">
            {formatRupiah(totalBelanja)}
          </p>
        </div>

        <div className="w-auto shrink-0">
          {filledItemCount === 0 && (
            <p className="mb-2 text-sm text-muted-foreground">
              Tambahkan nama barang agar pengeluaran bisa disimpan.
            </p>
          )}
          <Button
            type="submit"
            disabled={filledItemCount === 0 || isSubmitting}
            className="h-12 rounded-xl px-5 text-sm font-semibold sm:px-8 sm:text-base"
          >
            {isSubmitting ? 'Menyimpan...' : 'Simpan pengeluaran'}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default ExpenseFormFooter
