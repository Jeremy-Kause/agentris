import { EXPENSE_QUICK_ITEMS } from '../../utils/catatanConfig'
import CatatanChannelSegments from '../CatatanChannelSegments'
import CatatanDateSelect from '../CatatanDateSelect'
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
    <div className="shrink-0 space-y-3 sm:space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
        <CatatanDateSelect
          id="expense-date"
          value={tanggal}
          onChange={onTanggalChange}
          onBlur={onDateBlur}
          label="Tanggal"
          error={dateError}
          className={dateClassName}
        />

        <div className="space-y-2">
          <p className="hidden text-sm font-semibold text-foreground sm:block">
            Kanal belanja
          </p>
          <CatatanChannelSegments
            value={kategori}
            onChange={onKategoriChange}
            label="Kanal belanja"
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
