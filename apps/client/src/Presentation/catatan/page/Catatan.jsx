import IncomeSection from '@/Presentation/catatan/components/pemasukan/IncomeSection'
import ExpenseForm from '@/Presentation/catatan/components/pengeluaran/ExpenseForm'
import PageHeader from '@/components/common/PageHeader'
import PageLayout from '@/components/layout/PageLayout'
import CatatanModeTabs from '../components/CatatanModeTabs'
import CatatanDateSelect from '../components/CatatanDateSelect'
import CatatanNotice from '../components/CatatanNotice'
import { useCatatanPage } from '../hooks/useCatatanPage'
import '../catatan.css'

function Catatan() {
  const {
    activeTab,
    expenseDate,
    setExpenseDate,
    handleTabChange,
    notice,
    showNotice,
    clearNotice,
    handleConfirmOrder,
    handleAddExpense,
  } = useCatatanPage()

  return (
    <div className="catatan-audit-theme">
      <PageLayout
        fullHeight
        overlay={<CatatanNotice notice={notice} onClose={clearNotice} />}
        // Audit menampilkan tombol chat mengambang pada desktop, tanpa menutup ringkasan pesanan di mobile.
        chatButtonClassName="hidden lg:flex"
      >
        <PageHeader
          title="Catatan"
          titleClassName="font-brand"
          hideTitleRowOnMobile={activeTab !== 'pengeluaran'}
          actions={(
            <div className="flex items-center gap-2">
              {activeTab === 'pengeluaran' && (
                <CatatanDateSelect
                  id="expense-date-compact"
                  value={expenseDate}
                  onChange={(value) => {
                    clearNotice()
                    setExpenseDate(value)
                  }}
                  error={!expenseDate ? 'Pilih tanggal pengeluaran.' : ''}
                  variant="compact"
                  className="sm:hidden"
                />
              )}
              <div className="hidden sm:block">
                <CatatanModeTabs value={activeTab} onChange={handleTabChange} />
              </div>
            </div>
          )}
        >
          <div className="sm:hidden">
            <CatatanModeTabs value={activeTab} onChange={handleTabChange} />
          </div>
        </PageHeader>

        {activeTab === 'pemasukan' ? (
          <IncomeSection
            onSubmit={handleConfirmOrder}
            onInteract={clearNotice}
            onNotice={showNotice}
          />
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">
            <ExpenseForm
              onSubmit={handleAddExpense}
              onInteract={clearNotice}
              onNotice={showNotice}
              tanggal={expenseDate}
              onTanggalChange={setExpenseDate}
            />
          </div>
        )}
      </PageLayout>
    </div>
  )
}

export default Catatan
