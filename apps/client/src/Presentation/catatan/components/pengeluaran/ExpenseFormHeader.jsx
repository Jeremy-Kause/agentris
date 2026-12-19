import CatatanChannelSegments from '../CatatanChannelSegments'
import CatatanDateSelect from '../CatatanDateSelect'
import { EXPENSE_QUICK_ITEMS } from '../../utils/catatanConfig'
import QuickItemChips from './QuickItemChips'

function ExpenseFormHeader({
  tanggal,
  onTanggalChange,
  dateError,
  onDateBlur,
  dateClassName = '',
  kategori,
  onKategoriChange,
  onSelectQuickItem,
}) {
  return (
    <div className="shrink-0 space-y-4 border-b border-border pb-4 max-sm:border-0 max-sm:pb-0">
      <div className="grid gap-4 sm:grid-cols-2">
        <CatatanDateSelect
          id="expense-date"
          value={tanggal}
          onChange={onTanggalChange}
          onBlur={onDateBlur}
          label="Tanggal pengeluaran"
          error={dateError}
          className={dateClassName}
        />

        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Kanal belanja</p>
          <CatatanChannelSegments
            value={kategori}
            onChange={onKategoriChange}
            label="Pilih kanal belanja"
          />
        </div>
      </div>

      <QuickItemChips
        items={EXPENSE_QUICK_ITEMS}
        onSelect={onSelectQuickItem}
      />
    </div>
  )
}

export default ExpenseFormHeader
