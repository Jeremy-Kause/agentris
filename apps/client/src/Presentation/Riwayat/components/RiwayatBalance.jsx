import { formatRupiah } from '@/utils/formatRupiah'

function RiwayatBalance({ balance, loading }) {
  const values = [
    {
      label: 'Pemasukan',
      mobileLabel: 'Masuk',
      value: balance.pemasukan,
      className: 'text-[var(--riwayat-in)]',
      signed: false,
    },
    {
      label: 'Pengeluaran',
      mobileLabel: 'Keluar',
      value: balance.pengeluaran,
      className: 'text-[var(--riwayat-out)]',
      signed: false,
    },
    {
      label: 'Keuntungan',
      mobileLabel: 'Sisa',
      value: balance.selisih,
      className: balance.selisih < 0 ? 'text-[var(--riwayat-out)]' : 'text-foreground',
      signed: true,
    },
  ]

  return (
    <section
      aria-label="Ringkasan"
      aria-busy={loading}
      className="grid shrink-0 grid-cols-3 overflow-hidden rounded-[14px] border border-border bg-card sm:rounded-2xl"
    >
      {values.map(({ label, mobileLabel, value, className, signed }, index) => (
        <div
          key={label}
          className={`flex min-w-0 flex-col gap-0.5 px-3 py-2.5 sm:px-6 sm:py-[18px] ${
            index ? 'border-l border-[var(--riwayat-divider)]' : ''
          }`}
        >
          <p className="text-xs text-muted-foreground sm:hidden">{mobileLabel}</p>
          <p className="hidden text-sm text-muted-foreground sm:block">{label}</p>
          {loading ? (
            <div className="mt-1 h-4 w-16 max-w-full animate-pulse rounded-md bg-border motion-reduce:animate-none sm:h-7 sm:w-28" />
          ) : (
            <p
              className={`font-brand truncate text-sm leading-5 font-bold tabular-nums sm:text-[26px] sm:leading-8 sm:font-extrabold ${className}`}
            >
              {signed ? (value < 0 ? '−' : '+') : ''}
              {formatRupiah(Math.abs(value))}
            </p>
          )}
        </div>
      ))}
    </section>
  )
}

export default RiwayatBalance
