import { MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useChat } from '@/hooks/useChat'
import { formatRupiah } from '@/utils/formatRupiah'
import { formatEmptyPeriodPhrase, formatSignedRupiah } from '../utils/dashboardFormat'

function DashboardSummary({
  balance,
  highlights,
  period = 'minggu',
  loading = false,
}) {
  const { openChat } = useChat()

  if (loading) {
    return (
      <section
        aria-label="Memuat ringkasan"
        aria-busy="true"
        className="flex flex-col gap-3.5 rounded-2xl border border-border bg-card p-4 sm:gap-5 sm:p-6"
      >
        <div className="h-3.5 w-28 animate-pulse rounded-lg bg-secondary motion-reduce:animate-none" />
        <div className="h-11 w-64 max-w-full animate-pulse rounded-lg bg-secondary motion-reduce:animate-none" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="h-7 animate-pulse rounded-lg bg-secondary motion-reduce:animate-none" />
          <div className="h-7 animate-pulse rounded-lg bg-secondary motion-reduce:animate-none" />
          <div className="hidden h-7 animate-pulse rounded-lg bg-secondary motion-reduce:animate-none sm:block" />
        </div>
        <div className="h-2 w-full animate-pulse rounded-full bg-secondary motion-reduce:animate-none" />
      </section>
    )
  }

  const pemasukan = balance?.pemasukan ?? 0
  const pengeluaran = balance?.pengeluaran ?? 0
  const selisih = balance?.selisih ?? pemasukan - pengeluaran
  const totalNota = highlights?.totalNota ?? 0
  const averageOrderValue = highlights?.averageOrderValue ?? 0

  const isEmpty = pemasukan === 0 && pengeluaran === 0 && totalNota === 0
  const isNegative = selisih < 0
  const outPct = pemasukan > 0 ? Math.round((pengeluaran / pemasukan) * 100) : 0
  const sisaPct = pemasukan > 0 ? Math.max(0, 100 - outPct) : 0
  const cappedOutWidth = Math.min(100, Math.max(0, outPct))

  if (isEmpty) {
    return (
      <section
        aria-label="Ringkasan"
        className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:p-6"
      >
        <div className="flex flex-col gap-1">
          <span className="text-sm text-muted-foreground">Keuntungan</span>
          <span className="font-brand text-4xl leading-11 font-extrabold tracking-tight text-foreground sm:text-[40px] sm:leading-12">
            {formatRupiah(0)}
          </span>
        </div>

        <div className="flex flex-col items-center gap-3 rounded-xl bg-[var(--dashboard-soft)] px-4 py-6 text-center">
          <p className="text-base font-bold text-foreground">
            Belum ada transaksi {formatEmptyPeriodPhrase(period)}
          </p>
          <Button
            type="button"
            onClick={() => openChat()}
            className="h-11 gap-2 rounded-xl px-4.5 text-[15px] font-semibold"
          >
            <MessageCircle aria-hidden="true" className="size-[18px]" />
            <span>Catat lewat chat</span>
          </Button>
        </div>
      </section>
    )
  }

  const profitText = formatSignedRupiah(selisih, { showPlus: true })
  const barAriaLabel = isNegative
    ? pemasukan > 0
      ? `Pengeluaran ${outPct} persen dari pemasukan dan melebihi`
      : 'Pengeluaran melebihi pemasukan'
    : `Keuntungan ${sisaPct} persen, pengeluaran ${outPct} persen dari pemasukan`

  return (
    <section
      aria-label="Ringkasan"
      className="flex flex-col gap-3.5 rounded-2xl border border-border bg-card p-4 sm:gap-5 sm:p-6"
    >
      <div className="flex flex-col gap-3.5 lg:grid lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] lg:gap-0">
        <div className="flex flex-col gap-0.5 lg:gap-1 lg:pr-6">
          <span className="text-sm text-muted-foreground">Keuntungan</span>
          <span
            className={
              isNegative
                ? 'font-brand flex min-h-12 items-end text-[36px] leading-11 font-extrabold tracking-tight text-[var(--dashboard-out-text)] sm:text-[40px] sm:leading-12'
                : 'font-brand flex min-h-12 items-end text-[36px] leading-11 font-extrabold tracking-tight text-foreground sm:text-[40px] sm:leading-12'
            }
          >
            {profitText}
          </span>
          <span className="text-sm text-muted-foreground lg:hidden">
            {isNegative
              ? 'Pengeluaran lebih besar dari pemasukan'
              : `${sisaPct}% dari pemasukan`}
          </span>
        </div>

        <div className="grid grid-cols-2 border-t border-[var(--dashboard-divider)] pt-3.5 lg:contents">
          <div className="flex flex-col gap-0.5 pr-3 lg:gap-1 lg:border-l lg:border-[var(--dashboard-divider)] lg:px-6">
            <span className="text-[13.5px] text-muted-foreground lg:text-sm">
              Pemasukan
            </span>
            <span className="font-brand flex items-end text-xl leading-7 font-extrabold text-[var(--dashboard-in)] lg:min-h-12 lg:text-[28px] lg:leading-9">
              {formatRupiah(pemasukan)}
            </span>
          </div>

          <div className="flex flex-col gap-0.5 border-l border-[var(--dashboard-divider)] pl-4 lg:gap-1 lg:px-6">
            <span className="text-[13.5px] text-muted-foreground lg:text-sm">
              Pengeluaran
            </span>
            <span className="font-brand flex items-end text-xl leading-7 font-extrabold text-[var(--dashboard-out-text)] lg:min-h-12 lg:text-[28px] lg:leading-9">
              {formatRupiah(pengeluaran)}
            </span>
          </div>
        </div>

        <div className="flex items-baseline justify-between gap-3 text-sm text-muted-foreground lg:flex-col lg:justify-start lg:gap-1 lg:border-l lg:border-[var(--dashboard-divider)] lg:pl-6">
          <span>Nota penjualan</span>
          <div className="flex items-baseline gap-1.5 lg:flex-col lg:gap-0.5">
            <span className="font-brand text-base font-bold text-foreground tabular-nums lg:flex lg:min-h-12 lg:items-end lg:text-[28px] lg:leading-9 lg:font-extrabold">
              {totalNota}
            </span>
            {totalNota > 0 && (
              <span className="text-[13px] text-muted-foreground tabular-nums">
                <span className="lg:hidden">· rata-rata </span>
                <span className="hidden lg:inline">Rata-rata </span>
                {formatRupiah(averageOrderValue)}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div
          role="img"
          aria-label={barAriaLabel}
          className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-secondary"
        >
          {isNegative ? (
            <div className="h-full w-full bg-[var(--dashboard-out-mark)]" />
          ) : (
            <>
              {sisaPct > 0 && (
                <div
                  className="h-full bg-[var(--dashboard-in)] transition-[width] duration-300"
                  style={{ width: `${sisaPct}%` }}
                />
              )}
              {cappedOutWidth > 0 && (
                <div
                  className="h-full bg-[var(--dashboard-out-mark)] transition-[width] duration-300"
                  style={{ width: `${cappedOutWidth}%` }}
                />
              )}
            </>
          )}
        </div>

        {isNegative ? (
          <p className="text-[13.5px] text-muted-foreground tabular-nums">
            {pemasukan > 0
              ? `Pengeluaran ${outPct}% dari pemasukan`
              : 'Belum ada pemasukan pada periode ini'}
          </p>
        ) : (
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-muted-foreground sm:text-[13.5px]">
            <span className="inline-flex items-center gap-2 tabular-nums">
              <span
                aria-hidden="true"
                className="size-2.5 shrink-0 rounded-[3px] bg-[var(--dashboard-in)]"
              />
              Keuntungan {sisaPct}%
            </span>
            <span className="inline-flex items-center gap-2 tabular-nums">
              <span
                aria-hidden="true"
                className="size-2.5 shrink-0 rounded-[3px] bg-[var(--dashboard-out-mark)]"
              />
              <span className="sm:hidden">Pengeluaran {outPct}%</span>
              <span className="hidden sm:inline">
                Dipakai untuk pengeluaran {outPct}%
              </span>
            </span>
          </div>
        )}
      </div>
    </section>
  )
}

export default DashboardSummary
