import { useState } from 'react'
import { formatShortDate } from '@/utils/date'
import { formatRupiah } from '@/utils/formatRupiah'
import { formatSignedRupiah } from '../utils/dashboardFormat'
import RevenueBarChart from './RevenueBarChart'
import RevenueLineChart from './RevenueLineChart'

function formatBusiestText(highlights) {
  const maxDailyNota = highlights?.maxDailyNota ?? 0
  const dates = highlights?.busiestDates ?? []
  if (!maxDailyNota || dates.length === 0) return ''
  const shown = dates.slice(0, 2).map((d) => formatShortDate(d)).join(', ')
  const extra = dates.length > 2 ? ` (+${dates.length - 2})` : ''
  return `${shown}${extra} · ${maxDailyNota} nota`
}

function RevenueChart({
  data = [],
  chartType = 'bar',
  highlights,
  loading = false,
}) {
  const [selectedKey, setSelectedKey] = useState(null)

  if (loading) {
    return (
      <section
        aria-label="Memuat grafik pemasukan dan pengeluaran"
        aria-busy="true"
        className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:p-6"
      >
        <div className="h-5 w-52 animate-pulse rounded-lg bg-secondary motion-reduce:animate-none" />
        <div className="flex h-[220px] items-end gap-3 pt-4 sm:h-[260px]">
          {[60, 85, 45, 70, 55, 100, 65].map((height, index) => (
            <div
              key={index}
              className="flex-1 animate-pulse rounded-t-lg bg-secondary motion-reduce:animate-none"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      </section>
    )
  }

  const hasAnyValue = data.some(
    (point) => (point.pemasukan ?? 0) > 0 || (point.pengeluaran ?? 0) > 0,
  )
  const selectedPoint = data.find((point) => point.key === selectedKey) ?? null
  const busiestText = formatBusiestText(highlights)
  const isLine = chartType === 'line'
  const swatchClass = isLine
    ? 'h-[3px] w-4 rounded-full'
    : 'size-2.5 rounded-[3px]'

  return (
    <section
      aria-label="Grafik pemasukan dan pengeluaran"
      className="flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:gap-4 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-brand text-[17px] leading-6 font-extrabold text-foreground sm:text-lg sm:leading-[26px]">
          Pemasukan dan pengeluaran
        </h2>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[13px] text-secondary-foreground sm:text-[13.5px]">
        <div className="flex items-center gap-4 sm:gap-5">
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`${swatchClass} shrink-0 bg-[var(--dashboard-in)]`}
            />
            Pemasukan
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`${swatchClass} shrink-0 bg-[var(--dashboard-out-mark)]`}
            />
            Pengeluaran
          </span>
        </div>

        {busiestText && (
          <span className="text-[13px] text-muted-foreground tabular-nums">
            Tersibuk: <strong className="font-semibold text-foreground">{busiestText}</strong>
          </span>
        )}
      </div>

      {selectedPoint && (
        <div
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl bg-[var(--dashboard-soft)] px-3.5 py-2.5 text-[13.5px]"
        >
          <span className="font-semibold text-foreground">
            {selectedPoint.fullDate}
          </span>
          {selectedPoint.isFuture || selectedPoint.pemasukan === null ? (
            <span className="text-muted-foreground">Belum ada transaksi</span>
          ) : (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full bg-[var(--dashboard-in)]"
                />
                {formatRupiah(selectedPoint.pemasukan)}
              </span>
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full bg-[var(--dashboard-out-mark)]"
                />
                {formatRupiah(selectedPoint.pengeluaran)}
              </span>
              <span className="font-semibold text-foreground">
                Sisa {formatSignedRupiah(selectedPoint.pemasukan - selectedPoint.pengeluaran)}
              </span>
            </div>
          )}
        </div>
      )}

      {data.length === 0 || !hasAnyValue ? (
        <div className="flex min-h-[220px] flex-1 items-center justify-center rounded-xl bg-[var(--dashboard-soft)] px-4 text-center sm:min-h-[260px]">
          <p className="text-sm text-muted-foreground">
            Belum ada data transaksi pada periode ini.
          </p>
        </div>
      ) : (
        <>
          {isLine ? (
            <RevenueLineChart
              data={data}
              onSelectPoint={(point) => setSelectedKey(point.key)}
            />
          ) : (
            <RevenueBarChart
              data={data}
              onSelectPoint={(point) => setSelectedKey(point.key)}
            />
          )}

          <div className="sr-only">
            <table>
              <caption>Data pemasukan dan pengeluaran</caption>
              <thead>
                <tr>
                  <th scope="col">Periode</th>
                  <th scope="col">Pemasukan</th>
                  <th scope="col">Pengeluaran</th>
                  <th scope="col">Sisa</th>
                </tr>
              </thead>
              <tbody>
                {data.map((point) => (
                  <tr key={point.key}>
                    <th scope="row">{point.fullDate}</th>
                    <td>
                      {point.pemasukan === null
                        ? 'Belum ada transaksi'
                        : formatRupiah(point.pemasukan)}
                    </td>
                    <td>
                      {point.pengeluaran === null
                        ? 'Belum ada transaksi'
                        : formatRupiah(point.pengeluaran)}
                    </td>
                    <td>
                      {point.pemasukan === null || point.pengeluaran === null
                        ? '—'
                        : formatSignedRupiah(point.pemasukan - point.pengeluaran)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  )
}

export default RevenueChart
