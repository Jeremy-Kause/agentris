import { useState } from 'react'
import {
  AlertCircle,
  MessageSquare,
  Plus,
  RefreshCw,
  Search as SearchIcon,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { PAGE_SIZE, PLATFORM_FILTER_OPTIONS } from '../utils/ulasanConfig'
import ReviewCard from './ReviewCard'

function ReviewList({
  reviews = [],
  periodTotal = 0,
  periodLabel = 'periode ini',
  loading = false,
  error = null,
  invalidDateRange = false,
  onRetry,
  summary,
  sentimentFilter,
  onSentimentFilterChange,
  sourceFilter,
  onSourceFilterChange,
  searchQuery,
  onSearchChange,
  hasActiveFilters,
  onResetFilters,
  onOpenAddReview,
  mobilePeriodControl = null,
  canDelete = false,
  onRequestDelete,
}) {
  const filterKey = `${periodLabel}|${sentimentFilter}|${sourceFilter}|${searchQuery}`
  const [pagination, setPagination] = useState({ key: filterKey, count: PAGE_SIZE })
  const visibleCount = pagination.key === filterKey ? pagination.count : PAGE_SIZE
  const visibleReviews = reviews.slice(0, visibleCount)
  const remainingCount = Math.max(0, reviews.length - visibleReviews.length)

  const sentimentTabs = [
    { label: 'Semua', value: 'semua', count: summary?.total ?? 0 },
    { label: 'Positif', value: 'positif', count: summary?.positif ?? 0 },
    { label: 'Negatif', value: 'negatif', count: summary?.negatif ?? 0 },
  ]

  const emptyPeriodText =
    periodLabel === 'Bulan ini'
      ? 'Belum ada ulasan bulan ini'
      : `Belum ada ulasan pada ${periodLabel.toLowerCase()}`

  return (
    <section aria-label="Daftar ulasan" className="flex min-w-0 flex-col gap-3 sm:gap-3.5">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="relative min-w-0 flex-1 sm:min-w-[220px]">
            <SearchIcon
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 stroke-[2] text-muted-foreground"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange?.(event.currentTarget.value)}
              aria-label="Cari kata di ulasan"
              placeholder="Cari kata di ulasan…"
              className="h-12 w-full rounded-xl border border-input bg-card pr-3.5 pl-11 text-base text-foreground shadow-none placeholder:text-[var(--ulasan-placeholder)] focus-visible:border-ring focus-visible:ring-0 md:text-base"
            />
          </div>

          {mobilePeriodControl}
        </div>

        <div
          role="tablist"
          aria-label="Sentimen"
          className="grid grid-cols-3 gap-1 rounded-[14px] bg-secondary p-1 sm:inline-flex sm:w-auto sm:shrink-0"
        >
          {sentimentTabs.map(({ label, value, count }) => {
            const isActive = sentimentFilter === value
            return (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSentimentFilterChange?.(value)}
                className={cn(
                  'inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] px-2 text-[14.5px] font-semibold whitespace-nowrap transition-colors sm:h-10 sm:gap-2 sm:px-3.5',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-transparent text-secondary-foreground hover:text-foreground',
                )}
              >
                <span>{label}</span>
                <span
                  className={cn(
                    'rounded-full px-[7px] py-[1px] text-xs font-semibold tabular-nums',
                    isActive
                      ? 'bg-white/20 text-primary-foreground'
                      : 'bg-card text-secondary-foreground',
                  )}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Platform"
        className="ulasan-chips -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
      >
        {PLATFORM_FILTER_OPTIONS.map(({ value, label }) => {
          const isActive = sourceFilter === value
          return (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSourceFilterChange?.(value)}
              className={cn(
                'inline-flex h-10 shrink-0 cursor-pointer items-center rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-colors sm:h-9',
                isActive
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-input bg-card text-foreground hover:bg-secondary/60',
              )}
            >
              {label}
            </button>
          )
        })}
      </div>

      {invalidDateRange ? null : error ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-3.5 rounded-2xl border border-border bg-card px-6 py-12 text-center"
        >
          <span className="grid size-14 place-items-center rounded-full bg-[var(--ulasan-danger-soft)]">
            <AlertCircle
              aria-hidden="true"
              className="size-[26px] stroke-[2] text-[var(--ulasan-danger)]"
            />
          </span>
          <p className="text-[17px] font-bold text-foreground">
            Ulasan belum bisa dimuat
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl bg-primary px-5 text-[15px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <RefreshCw aria-hidden="true" className="size-[18px] stroke-[2.2]" />
            <span>Coba lagi</span>
          </button>
        </div>
      ) : loading ? (
        <div
          role="status"
          aria-busy="true"
          aria-label="Memuat ulasan"
          className="flex flex-col gap-3"
        >
          {[0, 1, 2].map((index) => (
            <div
              key={index}
              className="flex flex-col gap-2.5 rounded-2xl border border-border bg-card p-5"
            >
              <div className="h-8 w-24 animate-pulse rounded-full bg-secondary motion-reduce:animate-none" />
              <div className="h-3 w-full animate-pulse rounded-lg bg-secondary motion-reduce:animate-none" />
              <div className="h-3 w-2/3 animate-pulse rounded-lg bg-secondary motion-reduce:animate-none" />
            </div>
          ))}
        </div>
      ) : periodTotal === 0 && !hasActiveFilters ? (
        <div className="flex flex-col items-center justify-center gap-3.5 rounded-2xl border border-border bg-card px-6 py-14 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-accent">
            <MessageSquare
              aria-hidden="true"
              className="size-[26px] stroke-[2] text-primary"
            />
          </span>
          <p className="text-[17px] font-bold text-foreground">{emptyPeriodText}</p>
          <button
            type="button"
            onClick={onOpenAddReview}
            className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl bg-primary pr-5 pl-4 text-[15px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Plus aria-hidden="true" className="size-[18px] stroke-[2.4]" />
            <span>Tambah ulasan</span>
          </button>
        </div>
      ) : visibleReviews.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3.5 rounded-2xl border border-border bg-card px-6 py-14 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-[var(--ulasan-none-soft)]">
            <SearchIcon
              aria-hidden="true"
              className="size-[26px] stroke-[2] text-muted-foreground"
            />
          </span>
          <p className="text-[17px] font-bold text-foreground">
            Tidak ada ulasan yang cocok
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="h-11 cursor-pointer rounded-xl border border-input bg-card px-5 text-[15px] font-semibold text-foreground transition-colors hover:bg-secondary/60"
          >
            Reset filter
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-2.5 sm:gap-3">
            {visibleReviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                canDelete={canDelete}
                onRequestDelete={onRequestDelete}
              />
            ))}
          </div>

          {remainingCount > 0 && (
            <button
              type="button"
              onClick={() =>
                setPagination({ key: filterKey, count: visibleCount + PAGE_SIZE })
              }
              className="mt-1 h-12 cursor-pointer self-center rounded-xl border border-input bg-card px-6 text-[15px] font-semibold text-foreground transition-colors hover:bg-secondary/60"
            >
              Muat lebih ({remainingCount} lagi)
            </button>
          )}
        </>
      )}
    </section>
  )
}

export default ReviewList
