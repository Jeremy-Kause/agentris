import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarDays, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import PageHeader from '@/components/common/PageHeader'
import Toast from '@/components/common/Toast'
import PageLayout from '@/components/layout/PageLayout'
import { computeBalance } from '@/utils/transactionStats'
import DeleteTransactionDialog from '@/Presentation/Riwayat/components/DeleteTransactionDialog'
import EditTransactionModal from '@/Presentation/Riwayat/components/EditTransactionModal'
import RiwayatBalance from '@/Presentation/Riwayat/components/RiwayatBalance'
import RiwayatFilterSheet from '@/Presentation/Riwayat/components/RiwayatFilterSheet'
import TransactionDetailSheet from '@/Presentation/Riwayat/components/TransactionDetailSheet'
import TransactionHistory from '@/Presentation/Riwayat/components/TransactionHistory'
import TransactionUndoToast from '@/Presentation/Riwayat/components/TransactionUndoToast'
import { useRiwayatPage } from '../hooks/useRiwayatPage'
import { formatPeriodRangeLabel } from '../utils/periodLabel'
import '../riwayat.css'

function Riwayat() {
  const navigate = useNavigate()
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [selectedTransaction, setSelectedTransaction] = useState(null)
  const {
    alert,
    clearAlert,
    editingTx,
    pendingDelete,
    queuedDelete,
    setPendingDelete,
    closeEdit,
    handleOpenEdit,
    handleSaveIncome,
    handleSaveExpense,
    handleConfirmDelete,
    undoDelete,
    loading,
    error,
    reload,
    period,
    setPeriod,
    typeFilter,
    setTypeFilter,
    channelFilter,
    setChannelFilter,
    searchQuery,
    setSearchQuery,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    balance,
    transactions,
  } = useRiwayatPage()

  const visibleTransactions = useMemo(
    () => transactions.filter((item) => {
      if (!queuedDelete) return true
      const itemId = item.transaksiId || item.id
      const queuedId = queuedDelete.transaksiId || queuedDelete.id
      return !(item.tipe === queuedDelete.tipe && itemId === queuedId)
    }),
    [transactions, queuedDelete],
  )
  const visibleBalance = queuedDelete ? computeBalance(visibleTransactions) : balance

  const activeFilterCount = (period !== 'minggu' ? 1 : 0) + (channelFilter !== 'semua' ? 1 : 0)

  return (
    <div className="riwayat-audit-theme">
      <PageLayout
        fullHeight
        mainClassName="gap-3 sm:gap-4"
        chatButtonClassName="hidden lg:flex"
        overlay={(
          <>
            <Toast alert={alert} onClose={clearAlert} />
            <TransactionUndoToast transaction={queuedDelete} onUndo={undoDelete} />

            {isFilterOpen && (
              <RiwayatFilterSheet
                period={period}
                onPeriodChange={setPeriod}
                startDate={startDate}
                onStartDateChange={setStartDate}
                endDate={endDate}
                onEndDateChange={setEndDate}
                channelFilter={channelFilter}
                onChannelChange={setChannelFilter}
                onClose={() => setIsFilterOpen(false)}
                resultCount={visibleTransactions.length}
              />
            )}

            {selectedTransaction && (
              <TransactionDetailSheet
                transaction={selectedTransaction}
                onClose={() => setSelectedTransaction(null)}
                onEdit={(row) => {
                  setSelectedTransaction(null)
                  handleOpenEdit(row)
                }}
                onDelete={(row) => {
                  setSelectedTransaction(null)
                  setPendingDelete(row)
                }}
              />
            )}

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
        )}
      >
        <PageHeader
          title="Riwayat"
          titleClassName="font-brand"
          actions={(
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsFilterOpen(true)}
              className="h-11 max-w-full rounded-xl border-input bg-card px-3 font-semibold text-foreground sm:px-4"
              aria-label={`Pilih periode, ${formatPeriodRangeLabel(period, startDate, endDate)}`}
            >
              <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
              <span className="truncate">{formatPeriodRangeLabel(period, startDate, endDate)}</span>
              <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
            </Button>
          )}
        />

        <RiwayatBalance
          balance={visibleBalance}
          loading={loading}
        />

        <TransactionHistory
          key={`${period}-${typeFilter}-${channelFilter}-${searchQuery}`}
          items={visibleTransactions}
          loading={loading}
          error={error}
          typeFilter={typeFilter}
          onTypeFilterChange={setTypeFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenFilters={() => setIsFilterOpen(true)}
          activeFilterCount={activeFilterCount}
          onSelectTransaction={setSelectedTransaction}
          onRetry={reload}
          onGoToCatat={() => navigate('/catat')}
        />
      </PageLayout>
    </div>
  )
}

export default Riwayat
