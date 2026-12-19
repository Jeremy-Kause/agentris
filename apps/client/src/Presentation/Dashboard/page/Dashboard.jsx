import { CircleAlert, LoaderCircle, RefreshCw } from 'lucide-react'
import PageLayout from '@/components/layout/PageLayout'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'
import DashboardPeriodBar from '../components/DashboardPeriodBar'
import DashboardSummary from '../components/DashboardSummary'
import RecentTransactions from '../components/RecentTransactions'
import RevenueChart from '../components/RevenueChart'
import ReviewSentiment from '../components/ReviewSentiment'
import Terlaris from '../components/Terlaris'
import '../dashboard.css'
import { useDashboard } from '../hooks/useDashboard'

function Dashboard() {
  const { user } = useAuth()
  const {
    period,
    setPeriod,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    activeFilterRange,
    isInitialLoading,
    isRefreshing,
    dashboardError,
    reloadDashboard,
    reviewsInitialLoading,
    reviewsRefreshing,
    reviewsError,
    reloadReviews,
    balance,
    highlights,
    chartData,
    chartType,
    topMenus,
    recentTransactions,
    sentiment,
    latestReview,
  } = useDashboard()

  const anyRefreshing = isRefreshing || reviewsRefreshing

  const periodControl = (
    <DashboardPeriodBar
      period={period}
      onPeriodChange={setPeriod}
      startDate={startDate}
      endDate={endDate}
      onStartDateChange={setStartDate}
      onEndDateChange={setEndDate}
      activeRange={activeFilterRange}
    />
  )

  return (
    <div className="dashboard-audit-theme min-h-dvh">
      <PageLayout mainClassName="gap-3 sm:gap-5">
        <header className="flex items-center justify-between gap-3 sm:gap-4">
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <h1 className="min-w-0 truncate font-brand text-[22px] leading-7 font-extrabold tracking-tight text-foreground sm:text-[32px] sm:leading-10">
              {user?.nama ? `Halo, ${user.nama}` : 'Halo'}
            </h1>
            {anyRefreshing && (
              <span
                role="status"
                className="hidden h-8 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-[13.5px] font-semibold text-secondary-foreground sm:inline-flex"
              >
                <LoaderCircle
                  aria-hidden="true"
                  className="size-3.5 animate-spin text-primary motion-reduce:animate-none"
                />
                Memperbarui…
              </span>
            )}
          </div>
          <div className="shrink-0">{periodControl}</div>
        </header>

        {anyRefreshing && (
          <div className="sm:hidden">
            <span
              role="status"
              className="inline-flex h-8 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-[13px] font-semibold text-secondary-foreground"
            >
              <LoaderCircle
                aria-hidden="true"
                className="size-3.5 animate-spin text-primary motion-reduce:animate-none"
              />
              Memperbarui…
            </span>
          </div>
        )}

        {dashboardError ? (
          <>
            <section
              role="alert"
              className="flex flex-col items-center justify-center gap-3.5 rounded-2xl border border-border bg-card px-6 py-10 text-center"
            >
              <span className="grid size-14 place-items-center rounded-full bg-[var(--dashboard-danger-soft)] text-[var(--dashboard-danger)]">
                <CircleAlert aria-hidden="true" className="size-[26px]" />
              </span>
              <h2 className="text-[17px] font-bold text-foreground">
                Angka dan grafik belum bisa dimuat
              </h2>
              <Button
                type="button"
                onClick={reloadDashboard}
                className="h-12 gap-2 rounded-xl px-5 text-[15px] font-semibold"
              >
                <RefreshCw aria-hidden="true" className="size-[18px]" />
                <span>Coba lagi</span>
              </Button>
            </section>

            <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3">
              <div className="lg:col-span-1">
                <ReviewSentiment
                  sentiment={sentiment}
                  latestReview={latestReview}
                  loading={reviewsInitialLoading}
                  error={reviewsError}
                  onRetry={reloadReviews}
                />
              </div>
            </div>
          </>
        ) : (
          <div
            aria-busy={isRefreshing}
            className={cn(
              'flex flex-col gap-3 transition-opacity duration-200 sm:gap-5',
              isRefreshing && 'opacity-55',
            )}
          >
            <DashboardSummary
              balance={balance}
              highlights={highlights}
              period={period}
              loading={isInitialLoading}
            />

            <div className="grid grid-cols-1 gap-3 sm:gap-6 lg:grid-cols-3">
              <div className="min-w-0 lg:col-span-2">
                <RevenueChart
                  data={chartData}
                  chartType={chartType}
                  highlights={highlights}
                  loading={isInitialLoading}
                />
              </div>

              <div className="lg:col-span-1">
                <Terlaris items={topMenus} loading={isInitialLoading} />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:gap-6 lg:grid-cols-3">
              <div className="min-w-0 lg:col-span-2">
                <RecentTransactions
                  items={recentTransactions}
                  isToday={period === 'hari'}
                  loading={isInitialLoading}
                />
              </div>

              <div
                aria-busy={reviewsRefreshing}
                className={cn(
                  'transition-opacity duration-200 lg:col-span-1',
                  reviewsRefreshing && !isRefreshing && 'opacity-55',
                )}
              >
                <ReviewSentiment
                  sentiment={sentiment}
                  latestReview={latestReview}
                  loading={reviewsInitialLoading}
                  error={reviewsError}
                  onRetry={reloadReviews}
                />
              </div>
            </div>
          </div>
        )}
      </PageLayout>
    </div>
  )
}

export default Dashboard
