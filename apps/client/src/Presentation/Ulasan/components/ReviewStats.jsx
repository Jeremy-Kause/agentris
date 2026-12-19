import { ThumbsDown, ThumbsUp } from 'lucide-react'

function ReviewStats({ summary, loading = false }) {
  const {
    total = 0,
    positif = 0,
    negatif = 0,
    belumDianalisis = 0,
    positifPct = 0,
    negatifPct = 0,
    positifWidth = 0,
    negatifWidth = 0,
    noneWidth = 0,
  } = summary ?? {}

  if (loading) {
    return (
      <section
        aria-label="Memuat ringkasan sentimen"
        aria-busy="true"
        className="flex flex-col gap-3.5 rounded-[14px] border border-border bg-card p-4 sm:gap-[18px] sm:rounded-2xl sm:px-6 sm:py-5"
      >
        <div className="h-3.5 w-32 animate-pulse rounded-lg bg-secondary motion-reduce:animate-none" />
        <div className="grid grid-cols-2 gap-4 sm:gap-6">
          <div className="h-10 animate-pulse rounded-lg bg-secondary motion-reduce:animate-none" />
          <div className="h-10 animate-pulse rounded-lg bg-secondary motion-reduce:animate-none" />
        </div>
        <div className="h-2.5 w-full animate-pulse rounded-full bg-secondary motion-reduce:animate-none sm:h-3" />
      </section>
    )
  }

  const barLabel = `Positif ${positif}, negatif ${negatif}${
    belumDianalisis > 0 ? `, belum dianalisis ${belumDianalisis}` : ''
  }`

  return (
    <section
      aria-label="Ringkasan sentimen"
      className="flex flex-col gap-2.5 rounded-[14px] border border-border bg-card px-3.5 py-3 sm:gap-[18px] sm:rounded-2xl sm:px-6 sm:py-5"
    >
      <div className="hidden items-baseline justify-between sm:flex">
        <span className="text-sm font-bold text-secondary-foreground">
          Sentimen ulasan
        </span>
        <span className="text-sm text-muted-foreground tabular-nums">
          {total} ulasan
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-6">
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--ulasan-pos-soft)] sm:size-12">
            <ThumbsUp
              aria-hidden="true"
              className="size-[18px] stroke-[2.2] text-[var(--ulasan-pos)] sm:size-6"
            />
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="text-[13px] leading-[18px] text-muted-foreground sm:text-sm">
              Positif · {positif}
              <span className="hidden sm:inline"> ulasan</span>
            </span>
            <span className="font-brand text-[22px] leading-7 font-extrabold text-[var(--ulasan-pos)] tabular-nums sm:text-[32px] sm:leading-10">
              {positifPct}%
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--ulasan-neg-soft)] sm:size-12">
            <ThumbsDown
              aria-hidden="true"
              className="size-[18px] stroke-[2.2] text-[var(--ulasan-neg)] sm:size-6"
            />
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="text-[13px] leading-[18px] text-muted-foreground sm:text-sm">
              Negatif · {negatif}
              <span className="hidden sm:inline"> ulasan</span>
            </span>
            <span className="font-brand text-[22px] leading-7 font-extrabold text-[var(--ulasan-neg)] tabular-nums sm:text-[32px] sm:leading-10">
              {negatifPct}%
            </span>
          </div>
        </div>
      </div>

      <div
        role="img"
        aria-label={barLabel}
        className="flex h-2.5 w-full overflow-hidden rounded-full bg-secondary sm:h-3"
      >
        {positifWidth > 0 && (
          <div
            className="h-full bg-[var(--ulasan-pos)] transition-[width] duration-300"
            style={{ width: `${positifWidth}%` }}
          />
        )}
        {negatifWidth > 0 && (
          <div
            className="h-full bg-[var(--ulasan-neg)] transition-[width] duration-300"
            style={{ width: `${negatifWidth}%` }}
          />
        )}
        {noneWidth > 0 && (
          <div
            className="h-full bg-[var(--ulasan-none-bar)] transition-[width] duration-300"
            style={{ width: `${noneWidth}%` }}
          />
        )}
      </div>

      {belumDianalisis > 0 && (
        <div className="flex items-center gap-2 text-[13px] text-muted-foreground sm:-mt-1.5 sm:text-[13.5px]">
          <span
            aria-hidden="true"
            className="size-2.5 shrink-0 rounded-full bg-[var(--ulasan-none-bar)]"
          />
          <span className="tabular-nums">
            {belumDianalisis} ulasan belum dianalisis AI
          </span>
        </div>
      )}
    </section>
  )
}

export default ReviewStats
