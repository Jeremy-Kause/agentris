import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, CalendarDays, ChevronDown } from 'lucide-react'
import Toast from '@/components/common/Toast'
import PageLayout from '@/components/layout/PageLayout'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { computeBalance } from '@/utils/transactionStats'
import EditTransactionModal from '../components/EditTransactionModal'
import RiwayatBalance from '../components/RiwayatBalance'
import RiwayatFilterSheet from '../components/RiwayatFilterSheet'
import TransactionDetailSheet from '../components/TransactionDetailSheet'
import TransactionHistory from '../components/TransactionHistory'
import TransactionUndoToast from '../components/TransactionUndoToast'
import { useRiwayatPage } from '../hooks/useRiwayatPage'
import { formatPeriodRangeLabel } from '../utils/periodLabel'
import '../riwayat.css'

const DESKTOP_PERIODS = [
  { value: 'hari', label: 'Hari ini' },
  { value: 'minggu', label: '7 hari' },
  { value: 'bulan', label: 'Bulan ini' },
  { value: 'tahun', label: 'Tahun ini' },
]

function Riwayat() {
  const navigate = useNavigate()
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [selectedTransaction, setSelectedTransaction] = useState(null)
  const {
    alert,
    clearAlert,
    editingTx,
    queuedDelete,
    undoToastTransaction,
    closeEdit,
    handleOpenEdit,
    handleSaveIncome,
    handleSaveExpense,
    handleDelete,
    undoDelete,
    dismissUndoToast,
    loading,
    error,
    invalidDateRange,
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
    periodTotal,
    typeCounts,
    balance,
    transactions,
  } = useRiwayatPage()

  const visibleTransactions = useMemo(
    () =>
      transactions.filter((item) => {
        if (!queuedDelete) return true
        const itemId = item.transaksiId || item.id
        const queuedId = queuedDelete.transaksiId || queuedDelete.id
        return !(item.tipe === queuedDelete.tipe && itemId === queuedId)
      }),
    [transactions, queuedDelete],
  )
  const visibleBalance = queuedDelete
    ? computeBalance(visibleTransactions)
    : balance

  const rangeLabel = formatPeriodRangeLabel(period, startDate, endDate)
  const periodLabel =
    DESKTOP_PERIODS.find((option) => option.value === period)?.label ??
    'Pilih tanggal'
  const activeFilterCount =
    (period !== 'minggu' ? 1 : 0) + (channelFilter !== 'semua' ? 1 : 0)
  const hasActiveFilters =
    typeFilter !== 'semua' ||
    channelFilter !== 'semua' ||
    searchQuery.trim().length > 0
  const selectedId = selectedTransaction
    ? `${selectedTransaction.tipe}-${selectedTransaction.transaksiId || selectedTransaction.id}`
    : null

  const resetFilters = () => {
    setTypeFilter('semua')
    setChannelFilter('semua')
    setSearchQuery('')
  }

  return (
    <div className="riwayat-audit-theme">
      <PageLayout
        mainClassName="max-w-[1200px] gap-3 sm:gap-5"
        chatButtonClassName="hidden lg:flex"
        overlay={
          <>
            <Toast alert={alert} onClose={clearAlert} />
            <TransactionUndoToast
              transaction={undoToastTransaction}
              onUndo={undoDelete}
              onClose={dismissUndoToast}
            />

            {isFilterOpen && (
              <RiwayatFilterSheet
                period={period}
                onPeriodChange={setPeriod}
                startDate={startDate}
                onStartDateChange={setStartDate}
                endDate={endDate}
                onEndDateChange={setEndDate}
                typeFilter={typeFilter}
                onTypeFilterChange={setTypeFilter}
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
                  handleDelete(row)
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
                onRequestDelete={(tx) => handleDelete(tx)}
              />
            )}
          </>
        }
      >
        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-6">
            <h1 className="font-brand text-[26px] leading-8 font-extrabold tracking-[-0.02em] text-foreground sm:text-[32px] sm:leading-10">
              Riwayat
            </h1>

            <button
              type="button"
              onClick={() => setIsFilterOpen(true)}
              aria-label={`Periode: ${rangeLabel}`}
              className="inline-flex h-11 max-w-full cursor-pointer items-center gap-2 rounded-xl border border-input bg-card pr-3 pl-3.5 text-[14.5px] font-semibold text-foreground transition-colors hover:bg-secondary/60 lg:hidden"
            >
              <CalendarDays aria-hidden="true" className="size-[18px] shrink-0 stroke-[2] text-primary" />
              <span className="truncate tabular-nums">{rangeLabel}</span>
              <ChevronDown aria-hidden="true" className="size-4 shrink-0 stroke-[2.2] text-muted-foreground" />
            </button>

            <div className="hidden items-center gap-3.5 lg:flex">
              <span className="inline-flex items-center gap-2 text-[15px] font-semibold text-foreground tabular-nums">
                <CalendarDays aria-hidden="true" className="size-4 stroke-[2] text-primary" />
                <span>{rangeLabel}</span>
              </span>

              <div
                role="tablist"
                aria-label="Periode"
                className="inline-flex items-center gap-1 rounded-[14px] bg-secondary p-1"
              >
                {DESKTOP_PERIODS.map(({ value, label }) => {
                  const active = period === value
                  return (
                    <button
                      key={value}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setPeriod(value)}
                      className={cn(
                        'h-10 cursor-pointer rounded-[10px] px-4 text-[14.5px] font-semibold whitespace-nowrap transition-colors',
                        active
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-transparent text-secondary-foreground hover:text-foreground',
                      )}
                    >
                      {label}
                    </button>
                  )
                })}
                <button
                  type="button"
                  role="tab"
                  aria-selected={period === 'custom'}
                  aria-label="Pilih tanggal sendiri"
                  onClick={() => setPeriod('custom')}
                  className={cn(
                    'inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[10px] px-3.5 text-[14.5px] font-semibold whitespace-nowrap transition-colors',
                    period === 'custom'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-transparent text-secondary-foreground hover:text-foreground',
                  )}
                >
                  <CalendarDays aria-hidden="true" className="size-4 stroke-[2]" />
                  <span>Pilih tanggal</span>
                </button>
              </div>
            </div>
          </div>

          {period === 'custom' && (
            <div className="hidden flex-col gap-2.5 rounded-2xl border border-border bg-card p-4 lg:flex">
              <div className="grid max-w-lg grid-cols-2 gap-3">
                <label className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold text-foreground">
                  Dari
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(event) => setStartDate(event.currentTarget.value)}
                    className="h-12 rounded-xl border-input bg-card px-3.5 text-[15px] text-foreground shadow-none focus-visible:border-ring focus-visible:ring-0 md:text-[15px]"
                  />
                </label>
                <label className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold text-foreground">
                  Sampai
                  <Input
                    type="date"
                    value={endDate}
                    aria-invalid={invalidDateRange}
                    onChange={(event) => setEndDate(event.currentTarget.value)}
                    className={cn(
                      'h-12 rounded-xl bg-card px-3.5 text-[15px] text-foreground shadow-none focus-visible:border-ring focus-visible:ring-0 md:text-[15px]',
                      invalidDateRange
                        ? 'border-2 border-[var(--riwayat-danger)]'
                        : 'border-input',
                    )}
                  />
                </label>
              </div>
              {invalidDateRange && (
                <p
                  role="alert"
                  className="flex items-center gap-2 text-sm font-medium text-[var(--riwayat-danger)]"
                >
                  <AlertCircle aria-hidden="true" className="size-4 shrink-0 stroke-[2.2]" />
                  <span>Tanggal akhir harus setelah tanggal awal.</span>
                </p>
              )}
            </div>
          )}
        </section>

        <RiwayatBalance balance={visibleBalance} loading={loading} />

        <TransactionHistory
          key={`${period}-${typeFilter}-${channelFilter}-${searchQuery}`}
          items={visibleTransactions}
          periodTotal={periodTotal}
          periodLabel={periodLabel}
          typeCounts={typeCounts}
          loading={loading}
          error={error}
          invalidDateRange={invalidDateRange}
          typeFilter={typeFilter}
          onTypeFilterChange={setTypeFilter}
          channelFilter={channelFilter}
          onChannelChange={setChannelFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={resetFilters}
          onOpenFilters={() => setIsFilterOpen(true)}
          activeFilterCount={activeFilterCount}
          selectedId={selectedId}
          onSelectTransaction={setSelectedTransaction}
          onRetry={reload}
          onGoToCatat={() => navigate('/catat')}
        />
      </PageLayout>
    </div>
  )
}

export default Riwayat
