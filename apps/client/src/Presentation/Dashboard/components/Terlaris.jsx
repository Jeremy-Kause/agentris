import { formatRupiah } from '@/utils/formatRupiah'
import { menuBarPercent } from '@/utils/transactionStats'

function Terlaris({ items = [], limit = 5, loading = false }) {
  if (loading) {
    return (
      <section
        aria-label="Memuat menu terlaris"
        aria-busy="true"
        className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:p-6"
      >
        <div className="h-5 w-36 animate-pulse rounded-lg bg-secondary motion-reduce:animate-none" />
        <div className="flex flex-col gap-4">
          {[0, 1, 2, 3, 4].map((idx) => (
            <div key={idx} className="space-y-2">
              <div className="flex justify-between gap-4">
                <div className="h-4 w-32 animate-pulse rounded bg-secondary motion-reduce:animate-none" />
                <div className="h-4 w-16 animate-pulse rounded bg-secondary motion-reduce:animate-none" />
              </div>
              <div className="h-2 w-full animate-pulse rounded-full bg-secondary motion-reduce:animate-none" />
            </div>
          ))}
        </div>
      </section>
    )
  }

  const topItems = items.slice(0, limit)
  const maxSold = Math.max(...topItems.map((item) => item.sold ?? 0), 1)

  return (
    <section
      aria-label="Menu terlaris"
      className="flex h-full flex-col gap-3.5 rounded-2xl border border-border bg-card p-4 sm:p-6"
    >
      <h2 className="font-brand text-[17px] leading-6 font-extrabold text-foreground sm:text-lg sm:leading-[26px]">
        {limit} menu terlaris
      </h2>

      {topItems.length === 0 ? (
        <div className="flex flex-1 items-center justify-center rounded-xl bg-[var(--dashboard-soft)] px-4 py-8 text-center">
          <p className="text-sm text-muted-foreground">
            Belum ada data penjualan pada periode ini.
          </p>
        </div>
      ) : (
        <ol className="flex flex-col gap-3.5 sm:gap-4">
          {topItems.map((item, index) => {
            const rank = item.rank ?? index + 1
            const widthPct = menuBarPercent(item.sold ?? 0, maxSold)
            const hasRevenue = Number.isFinite(item.revenue)

            return (
              <li key={item.name} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 truncate text-[15px] font-semibold text-foreground sm:text-[15.5px]">
                    <span className="inline-block w-5 font-medium text-muted-foreground tabular-nums">
                      {rank}
                    </span>
                    {item.name}
                  </span>
                  <span className="shrink-0 text-[14.5px] font-bold tabular-nums text-foreground sm:text-[15px]">
                    {item.sold} terjual
                  </span>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--dashboard-divider)]">
                  <div
                    className="h-full rounded-full bg-primary transition-[width] duration-300"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>

                {hasRevenue && (
                  <span className="text-[13px] tabular-nums text-muted-foreground sm:text-[13.5px]">
                    {formatRupiah(item.revenue)}
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

export default Terlaris
