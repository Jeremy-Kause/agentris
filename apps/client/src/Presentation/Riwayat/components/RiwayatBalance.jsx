import { formatRupiah } from '@/utils/formatRupiah'

function RiwayatBalance({ balance, loading }) {
  const values = [
    { label: 'Masuk', value: balance.pemasukan, className: 'text-emerald-700' },
    { label: 'Keluar', value: balance.pengeluaran, className: 'text-rose-700' },
    {
      label: 'Sisa',
      value: balance.selisih,
      className: balance.selisih < 0 ? 'text-rose-700' : 'text-foreground',
      signed: true,
    },
  ]

  return (
    <section
      aria-label="Ringkasan saldo transaksi terpilih"
      aria-busy={loading}
      className="grid shrink-0 grid-cols-3 overflow-hidden rounded-2xl border border-border bg-card"
    >
      {values.map(({ label, value, className, signed }, index) => (
        <div
          key={label}
          className={`min-w-0 px-3 py-2.5 sm:px-4 ${index ? 'border-l border-border' : ''}`}
        >
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          {loading ? (
            <div className="mt-1 h-5 w-20 max-w-full animate-pulse rounded bg-secondary" />
          ) : (
            <p className={`truncate text-sm font-bold tabular-nums sm:text-base ${className}`}>
              {signed && value > 0 ? '+' : ''}{formatRupiah(value)}
            </p>
          )}
        </div>
      ))}
    </section>
  )
}

export default RiwayatBalance
