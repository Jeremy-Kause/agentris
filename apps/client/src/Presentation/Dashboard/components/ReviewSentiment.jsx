import { ThumbsDown, ThumbsUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatShortDate } from '@/utils/date'

function ReviewSentiment({
  sentiment,
  latestReview = null,
  loading = false,
  error = null,
  onRetry,
}) {
  const {
    total = 0,
    positif = 0,
    negatif = 0,
    belumDianalisis = 0,
    positifPct = 0,
    negatifPct = 0,
  } = sentiment ?? {}

  if (loading) {
    return (
      <section
        aria-label="Memuat sentimen ulasan"
        aria-busy="true"
        className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:p-6"
      >
        <div className="flex items-center justify-between">
          <div className="h-5 w-32 animate-pulse rounded-lg bg-secondary motion-reduce:animate-none" />
          <div className="h-4 w-20 animate-pulse rounded bg-secondary motion-reduce:animate-none" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="h-16 animate-pulse rounded-xl bg-secondary motion-reduce:animate-none" />
          <div className="h-16 animate-pulse rounded-xl bg-secondary motion-reduce:animate-none" />
        </div>
        <div className="h-2 w-full animate-pulse rounded-full bg-secondary motion-reduce:animate-none" />
      </section>
    )
  }

  const posWidth = total > 0 ? (positif / total) * 100 : 0
  const negWidth = total > 0 ? (negatif / total) * 100 : 0
  const noneWidth = total > 0 ? (belumDianalisis / total) * 100 : 0
  const barLabel = `Positif ${positif}, negatif ${negatif}${
    belumDianalisis > 0 ? `, belum dianalisis ${belumDianalisis}` : ''
  }`

  const latestIsPos = latestReview?.sentimen === 'positif'
  const latestIsNeg = latestReview?.sentimen === 'negatif'

  return (
    <section
      aria-label="Sentimen ulasan"
      className="flex h-full flex-col gap-3.5 rounded-2xl border border-border bg-card p-4 sm:gap-4 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-brand text-[17px] leading-6 font-extrabold text-foreground sm:text-lg sm:leading-[26px]">
          Sentimen ulasan
        </h2>
        <Link
          to="/ulasan"
          aria-label="Lihat semua ulasan"
          className="inline-flex min-h-11 items-center rounded-lg px-1 text-sm font-bold text-primary hover:underline sm:min-h-0 sm:text-[14.5px]"
        >
          Lihat semua
        </Link>
      </div>

      {error ? (
        <div
          role="alert"
          className="flex flex-1 flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--dashboard-soft)] px-4 py-5"
        >
          <p className="text-[14.5px] text-muted-foreground">
            Ulasan belum bisa dimuat
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-input bg-card px-4 text-[14.5px] font-semibold text-foreground transition-colors hover:bg-secondary/60"
            >
              Coba lagi
            </button>
          )}
        </div>
      ) : total === 0 ? (
        <div className="flex flex-1 items-center justify-center rounded-xl bg-[var(--dashboard-soft)] px-4 py-8 text-center">
          <p className="text-[14.5px] text-muted-foreground">
            Belum ada ulasan di periode ini
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="flex flex-col gap-0.5">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-[var(--dashboard-in)] sm:text-[14.5px]">
                <ThumbsUp aria-hidden="true" className="size-[17px] stroke-[2.4] sm:size-[18px]" />
                Positif
              </span>
              <span className="font-brand text-[28px] leading-9 font-extrabold tabular-nums text-[var(--dashboard-in)] sm:text-[32px] sm:leading-10">
                {positifPct}%
              </span>
              <span className="text-[13px] tabular-nums text-muted-foreground sm:text-[13.5px]">
                {positif} ulasan
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-[var(--dashboard-out-text)] sm:text-[14.5px]">
                <ThumbsDown aria-hidden="true" className="size-[17px] stroke-[2.4] sm:size-[18px]" />
                Negatif
              </span>
              <span className="font-brand text-[28px] leading-9 font-extrabold tabular-nums text-[var(--dashboard-out-text)] sm:text-[32px] sm:leading-10">
                {negatifPct}%
              </span>
              <span className="text-[13px] tabular-nums text-muted-foreground sm:text-[13.5px]">
                {negatif} ulasan
              </span>
            </div>
          </div>

          <div
            role="img"
            aria-label={barLabel}
            className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-secondary"
          >
            {posWidth > 0 && (
              <div
                className="h-full bg-[var(--dashboard-in)] transition-[width] duration-300"
                style={{ width: `${posWidth}%` }}
              />
            )}
            {negWidth > 0 && (
              <div
                className="h-full bg-[var(--dashboard-out-mark)] transition-[width] duration-300"
                style={{ width: `${negWidth}%` }}
              />
            )}
            {noneWidth > 0 && (
              <div
                className="h-full bg-[var(--dashboard-none-bar)] transition-[width] duration-300"
                style={{ width: `${noneWidth}%` }}
              />
            )}
          </div>

          {belumDianalisis > 0 && (
            <div className="-mt-1.5 flex items-center gap-2 text-[13.5px] text-muted-foreground tabular-nums">
              <span
                aria-hidden="true"
                className="size-2.5 shrink-0 rounded-[3px] bg-[var(--dashboard-none-bar)]"
              />
              <span>{belumDianalisis} ulasan belum dianalisis AI</span>
            </div>
          )}

          {latestReview && (
            <div className="mt-auto flex flex-col gap-2 border-t border-[var(--dashboard-divider)] pt-3.5 sm:pt-4">
              <span className="text-[13px] font-semibold text-muted-foreground">
                Ulasan terbaru
              </span>
              <div className="flex items-center justify-between gap-2">
                {latestIsPos ? (
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-[var(--dashboard-in)] sm:text-[14.5px]">
                    <ThumbsUp aria-hidden="true" className="size-[17px] stroke-[2.4]" />
                    Positif
                  </span>
                ) : latestIsNeg ? (
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-[var(--dashboard-out-text)] sm:text-[14.5px]">
                    <ThumbsDown aria-hidden="true" className="size-[17px] stroke-[2.4]" />
                    Negatif
                  </span>
                ) : (
                  <span className="text-sm font-semibold text-muted-foreground">
                    Belum dianalisis
                  </span>
                )}
                <span className="text-[13px] text-muted-foreground tabular-nums">
                  {[latestReview.sumberLabel, latestReview.tanggal && formatShortDate(latestReview.tanggal)]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </div>
              <p className="line-clamp-3 text-[15px] leading-[23px] text-foreground">
                {latestReview.ulasan}
              </p>
            </div>
          )}
        </>
      )}
    </section>
  )
}

export default ReviewSentiment
