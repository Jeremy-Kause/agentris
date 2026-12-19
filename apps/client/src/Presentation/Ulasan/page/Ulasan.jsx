import { AlertCircle, CalendarDays, Plus } from 'lucide-react'
import DropdownSelect from '@/components/common/DropdownSelect'
import PageLayout from '@/components/layout/PageLayout'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { formatShortDate } from '@/utils/date'
import { resolvePeriodBounds } from '@/utils/periodFilter'
import AddReviewModal from '../components/AddReviewModal'
import ReviewList from '../components/ReviewList'
import ReviewStats from '../components/ReviewStats'
import UlasanToast from '../components/UlasanToast'
import { useUlasanPage } from '../hooks/useUlasanPage'
import {
  DESKTOP_PERIOD_OPTIONS,
  MOBILE_PERIOD_OPTIONS,
} from '../utils/ulasanConfig'
import '../styles/ulasan.css'

function formatRangeLabel(period, startDate, endDate) {
  const { start, end } = resolvePeriodBounds(period, startDate, endDate)
  if (!start || !end) return 'Pilih rentang tanggal'
  if (start === end) return formatShortDate(start)
  return `${formatShortDate(start)}–${formatShortDate(end)}`
}

function Ulasan() {
  const {
    notice,
    clearNotice,
    canDelete,
    isAddOpen,
    openAddReview,
    closeAddReview,
    handleAddReview,
    handleRequestDelete,
    loading,
    error,
    reload,
    invalidDateRange,
    period,
    setPeriod,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    sentimentFilter,
    setSentimentFilter,
    sourceFilter,
    setSourceFilter,
    searchQuery,
    setSearchQuery,
    hasActiveFilters,
    resetFilters,
    periodTotal,
    summary,
    reviews,
  } = useUlasanPage()

  const rangeText = formatRangeLabel(period, startDate, endDate)
  const periodLabel =
    MOBILE_PERIOD_OPTIONS.find((option) => option.value === period)?.label ??
    'Periode ini'

  const mobilePeriodControl = (
    <div className="shrink-0 lg:hidden">
      <DropdownSelect
        value={period}
        onChange={setPeriod}
        options={MOBILE_PERIOD_OPTIONS}
        ariaLabel={`Periode: ${periodLabel}, ${rangeText}`}
        icon={<CalendarDays aria-hidden="true" className="size-[18px] text-primary" />}
        className="h-12 min-w-0 rounded-xl border border-input bg-card px-3 py-0 text-[14.5px] font-semibold text-foreground shadow-none sm:text-[14.5px]"
      />
    </div>
  )

  return (
    <PageLayout
      mainClassName="ulasan-page max-w-[1200px] gap-3 sm:gap-5"
      overlay={
        <>
          <UlasanToast notice={notice} onClose={clearNotice} />

          {isAddOpen && (
            <AddReviewModal
              onClose={closeAddReview}
              onSubmit={handleAddReview}
            />
          )}
        </>
      }
    >
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-6">
          <h1 className="hidden font-brand text-[26px] leading-8 font-extrabold tracking-[-0.02em] text-foreground sm:block sm:text-[32px] sm:leading-10">
            Ulasan
          </h1>

          <div className="flex items-center gap-2 text-[14.5px] font-semibold text-foreground tabular-nums sm:hidden">
            <CalendarDays aria-hidden="true" className="size-4 stroke-[2] text-primary" />
            <span>
              {periodLabel} · {rangeText}
            </span>
          </div>

          <div className="flex items-center gap-3.5">
            <span className="hidden items-center gap-2 text-[15px] font-semibold text-foreground tabular-nums lg:inline-flex">
              <CalendarDays aria-hidden="true" className="size-4 stroke-[2] text-primary" />
              <span>{rangeText}</span>
            </span>

            <div
              role="tablist"
              aria-label="Periode"
              className="hidden items-center gap-1 rounded-[14px] bg-secondary p-1 lg:inline-flex"
            >
              {DESKTOP_PERIOD_OPTIONS.map(({ value, label }) => {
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

            <button
              type="button"
              onClick={openAddReview}
              className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xl bg-primary pr-4 pl-3 text-[15px] font-semibold whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary/90 sm:h-12 sm:gap-2 sm:pr-5 sm:pl-4"
            >
              <Plus aria-hidden="true" className="size-[18px] stroke-[2.4]" />
              <span className="sm:hidden">Tambah</span>
              <span className="hidden sm:inline">Tambah ulasan</span>
            </button>
          </div>
        </div>

        <div className="hidden items-center gap-2 px-1 text-[15px] font-semibold text-foreground tabular-nums sm:flex lg:hidden">
          <CalendarDays aria-hidden="true" className="size-4 stroke-[2] text-primary" />
          <span>
            {periodLabel} · {rangeText}
          </span>
        </div>

        {period === 'custom' && (
          <div className="flex flex-col gap-2.5 rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:max-w-lg">
              <label className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold text-foreground">
                Dari
                <Input
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.currentTarget.value)}
                  className="h-12 rounded-xl border border-input bg-card px-3.5 text-[15px] text-foreground shadow-none focus-visible:border-ring focus-visible:ring-0 md:text-[15px]"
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
                      ? 'border-2 border-[var(--ulasan-danger)]'
                      : 'border border-input',
                  )}
                />
              </label>
            </div>

            {invalidDateRange && (
              <p
                role="alert"
                className="flex items-center gap-2 text-sm font-medium text-[var(--ulasan-danger)]"
              >
                <AlertCircle aria-hidden="true" className="size-4 shrink-0 stroke-[2.2]" />
                <span>Tanggal akhir harus sesudah tanggal awal.</span>
              </p>
            )}
          </div>
        )}
      </section>

      <ReviewStats summary={summary} loading={loading} />

      <ReviewList
        reviews={reviews}
        periodTotal={periodTotal}
        periodLabel={periodLabel}
        loading={loading}
        error={error}
        invalidDateRange={invalidDateRange}
        onRetry={reload}
        summary={summary}
        sentimentFilter={sentimentFilter}
        onSentimentFilterChange={setSentimentFilter}
        sourceFilter={sourceFilter}
        onSourceFilterChange={setSourceFilter}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={resetFilters}
        onOpenAddReview={openAddReview}
        mobilePeriodControl={mobilePeriodControl}
        canDelete={canDelete}
        onRequestDelete={handleRequestDelete}
      />
    </PageLayout>
  )
}

export default Ulasan
