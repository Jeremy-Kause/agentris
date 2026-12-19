import { Calendar } from 'lucide-react'
import Balance from '@/components/common/Balance'
import DateRangeFilter from '@/components/common/DateRangeFilter'
import DropdownSelect from '@/components/common/DropdownSelect'
import PageHeader from '@/components/common/PageHeader'
import Toast from '@/components/common/Toast'
import PageLayout from '@/components/layout/PageLayout'
import DeleteTransactionDialog from '@/Presentation/Riwayat/components/DeleteTransactionDialog'
import EditTransactionModal from '@/Presentation/Riwayat/components/EditTransactionModal'
import Transaksi from '@/Presentation/Riwayat/components/Transaksi'
import { useRiwayatPage } from '../hooks/useRiwayatPage'
import { PERIOD_OPTIONS } from '@/utils/periodFilter'

function Riwayat() {
  const {
    alert,
    clearAlert,
    editingTx,
    pendingDelete,
    setPendingDelete,
    closeEdit,
    handleOpenEdit,
    handleSaveIncome,
    handleSaveExpense,
    handleConfirmDelete,
    loading,
    error,
    period,
    setPeriod,
    typeFilter,
    setTypeFilter,
    channelFilter,
    setChannelFilter,
    viewMode,
    setViewMode,
    searchQuery,
    setSearchQuery,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    balance,
    transactions,
  } = useRiwayatPage()

  return (
    <PageLayout
      fullHeight
      overlay={
        <>
          <Toast alert={alert} onClose={clearAlert} />

          {editingTx && (
            <EditTransactionModal
              key={`${editingTx.tipe}-${editingTx.transaksiId || editingTx.id}`}
              transaction={editingTx}
              onClose={closeEdit}
              onSaveIncome={handleSaveIncome}
              onSaveExpense={handleSaveExpense}
              onRequestDelete={(tx) => setPendingDelete(tx)}
            />
          )}

          {pendingDelete && (
            <DeleteTransactionDialog
              key={`del-${pendingDelete.transaksiId || pendingDelete.id}`}
              transaction={pendingDelete}
              onCancel={() => setPendingDelete(null)}
              onConfirm={handleConfirmDelete}
            />
          )}
        </>
      }
    >
      <PageHeader
        title="Riwayat"
        actions={
          <DropdownSelect
            value={period}
            onChange={setPeriod}
            options={PERIOD_OPTIONS}
            ariaLabel="Filter periode"
            icon={<Calendar className="h-4 w-4" />}
          />
        }
      >
        {period === 'custom' && (
          <DateRangeFilter
            idPrefix="riwayat"
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
          />
        )}
      </PageHeader>

      <div className="shrink-0">
        <Balance
          pemasukan={balance.pemasukan}
          pengeluaran={balance.pengeluaran}
          selisih={balance.selisih}
          loading={loading}
        />
      </div>

      <div className="flex-1 min-h-0">
        <Transaksi
          items={transactions}
          loading={loading}
          error={error}
          typeFilter={typeFilter}
          onTypeFilterChange={setTypeFilter}
          channelFilter={channelFilter}
          onChannelFilterChange={setChannelFilter}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onEdit={handleOpenEdit}
        />
      </div>
    </PageLayout>
  )
}

export default Riwayat
