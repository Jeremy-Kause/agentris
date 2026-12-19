import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ChevronRight,
  Plus,
  RefreshCw,
  UtensilsCrossed,
} from 'lucide-react'
import MenuAvailabilitySwitch from '@/Presentation/Menus/components/MenuAvailabilitySwitch'
import { cn } from '@/lib/utils'
import { formatRupiah } from '@/utils/formatRupiah'

const SKELETON_ROWS = Array.from({ length: 5 }, (_, index) => index)

function MenuTable({
  menus = [],
  total = 0,
  loading = false,
  error = null,
  searchQuery = '',
  hasActiveFilters = false,
  savingMenuIds = new Set(),
  onRetry,
  onResetFilters,
  onAddMenu,
  onToggleActive,
  onEdit,
}) {
  const [sort, setSort] = useState({ column: 'name', direction: 'ascending' })

  const sortedMenus = useMemo(() => {
    const direction = sort.direction === 'ascending' ? 1 : -1
    return [...menus].sort((left, right) => {
      const comparison =
        sort.column === 'price'
          ? Number(left.price) - Number(right.price)
          : String(left.name || '').localeCompare(String(right.name || ''), 'id', {
              sensitivity: 'base',
            })
      return comparison * direction
    })
  }, [menus, sort])

  const toggleSort = (column) => {
    setSort((current) => ({
      column,
      direction:
        current.column === column && current.direction === 'ascending'
          ? 'descending'
          : 'ascending',
    }))
  }

  const sortButton = (column, label) => {
    const active = sort.column === column
    const arrow = active
      ? sort.direction === 'ascending'
        ? '↑'
        : '↓'
      : '↕'

    return (
      <button
        type="button"
        onClick={() => toggleSort(column)}
        aria-label={`Urutkan berdasarkan ${label}`}
        className="inline-flex min-h-9 items-center gap-2 rounded-lg px-1 text-left hover:text-foreground focus-visible:outline-none"
      >
        <span>{label}</span>
        <span aria-hidden="true" className="text-base text-muted-foreground">
          {arrow}
        </span>
      </button>
    )
  }

  if (loading) {
    return (
      <section
        aria-label="Daftar menu"
        aria-busy="true"
        className="overflow-hidden rounded-2xl border border-border bg-card"
      >
        <p className="sr-only" role="status">
          Memuat daftar menu…
        </p>
        <div className="hidden lg:block">
          <div className="flex h-12 items-center border-b border-border bg-background/70 px-5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Daftar menu
          </div>
          {SKELETON_ROWS.map((row) => (
            <div
              key={row}
              className="grid h-16 grid-cols-[1fr_140px_140px_190px_100px] items-center gap-4 border-b border-border px-5 last:border-0"
            >
              <div className="h-4 w-40 max-w-full animate-pulse rounded bg-secondary motion-reduce:animate-none" />
              <div className="h-4 w-20 animate-pulse rounded bg-secondary motion-reduce:animate-none" />
              <div className="ml-auto h-4 w-16 animate-pulse rounded bg-secondary motion-reduce:animate-none" />
              <div className="h-8 w-28 animate-pulse rounded-full bg-secondary motion-reduce:animate-none" />
              <div className="ml-auto h-9 w-16 animate-pulse rounded-lg bg-secondary motion-reduce:animate-none" />
            </div>
          ))}
        </div>
        <div className="lg:hidden">
          {SKELETON_ROWS.map((row) => (
            <div
              key={row}
              className="flex h-[72px] items-center justify-between gap-4 border-b border-border px-4 last:border-0"
            >
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-4 w-40 max-w-full animate-pulse rounded bg-secondary motion-reduce:animate-none" />
                <div className="h-3 w-28 animate-pulse rounded bg-secondary motion-reduce:animate-none" />
              </div>
              <div className="h-6 w-20 animate-pulse rounded-full bg-secondary motion-reduce:animate-none" />
            </div>
          ))}
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section
        role="alert"
        aria-label="Daftar menu"
        className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-10 text-center"
      >
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--menu-danger-soft)] text-[var(--menu-danger)]">
          <AlertTriangle aria-hidden="true" className="h-6 w-6" />
        </span>
        <h2 className="mt-4 font-brand text-lg font-bold text-foreground">
          Daftar menu belum bisa dimuat
        </h2>
        <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Periksa koneksi internet, lalu coba lagi.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <RefreshCw aria-hidden="true" className="h-4 w-4" />
          Coba lagi
        </button>
      </section>
    )
  }

  if (menus.length === 0) {
    const noCatalog = total === 0

    return (
      <section
        aria-label="Daftar menu"
        className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-10 text-center"
      >
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--menu-selected)] text-primary">
          <UtensilsCrossed aria-hidden="true" className="h-6 w-6" />
        </span>
        <h2 className="mt-4 font-brand text-lg font-bold text-foreground">
          {noCatalog
            ? 'Belum ada menu'
            : searchQuery.trim()
              ? `Tidak ada menu “${searchQuery.trim()}”`
              : 'Tidak ada menu yang cocok'}
        </h2>
        <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {noCatalog
            ? 'Tambahkan menu pertama agar bisa dipilih di halaman Catat.'
            : 'Coba kata lain atau hapus filter yang sedang aktif.'}
        </p>
        {noCatalog ? (
          <button
            type="button"
            onClick={onAddMenu}
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            Tambah menu pertama
          </button>
        ) : (
          <button
            type="button"
            onClick={onResetFilters}
            disabled={!hasActiveFilters}
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--menu-control)] bg-card px-4 text-sm font-semibold text-foreground hover:bg-secondary"
          >
            <RefreshCw aria-hidden="true" className="h-4 w-4" />
            Hapus filter
          </button>
        )}
      </section>
    )
  }

  return (
    <section
      aria-label="Daftar menu"
      className="flex min-h-0 flex-1 flex-col bg-transparent"
    >
      <div className="max-h-[calc(100dvh-16rem)] min-h-0 flex-1 overflow-y-auto overscroll-contain bg-transparent pr-0.5 lg:max-h-none">
        <div className="overflow-clip rounded-2xl border border-border bg-card shadow-xs">
          <div className="hidden lg:block">
            <table className="w-full table-fixed border-collapse text-left">
              <thead className="sticky top-0 z-10 h-12 border-b border-border bg-background/90 text-xs font-semibold uppercase tracking-wide text-muted-foreground backdrop-blur-xs">
            <tr>
              <th
                scope="col"
                aria-sort={sort.column === 'name' ? sort.direction : 'none'}
                className="w-[34%] px-5"
              >
                {sortButton('name', 'Menu')}
              </th>
              <th scope="col" className="w-[19%] px-4">
                Kategori
              </th>
              <th
                scope="col"
                aria-sort={sort.column === 'price' ? sort.direction : 'none'}
                className="w-[17%] px-4 text-right"
              >
                <span className="flex justify-end">{sortButton('price', 'Harga')}</span>
              </th>
              <th scope="col" className="w-[19%] px-4">
                Ketersediaan
              </th>
              <th scope="col" className="w-[11%] px-5 text-right">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {sortedMenus.map((menu) => {
              const isAvailable = menu.aktif !== false
              const isSaving = savingMenuIds.has(menu.id)

              return (
                <tr
                  key={menu.id}
                  className={cn(
                    'h-16 transition-colors hover:bg-background/60',
                    !isAvailable && 'bg-[var(--menu-unavailable-row)]',
                  )}
                >
                  <th scope="row" className="max-w-0 px-5 text-left font-medium">
                    <span
                      className={cn(
                        'block truncate text-base font-semibold',
                        isAvailable ? 'text-foreground' : 'text-muted-foreground',
                      )}
                    >
                      {menu.name}
                    </span>
                  </th>
                  <td className="truncate px-4 text-sm text-muted-foreground">
                    {menu.kategori}
                  </td>
                  <td className="px-4 text-right text-base font-bold tabular-nums text-foreground">
                    {formatRupiah(menu.price)}
                  </td>
                  <td className="px-4">
                    <MenuAvailabilitySwitch
                      menu={menu}
                      checked={isAvailable}
                      disabled={isSaving}
                      onChange={(checked) => onToggleActive?.(menu, checked)}
                    />
                  </td>
                  <td className="px-5 text-right">
                    <button
                      type="button"
                      onClick={() => onEdit?.(menu)}
                      aria-label={`Ubah ${menu.name}`}
                      className="min-h-10 rounded-xl border border-[var(--menu-control)] bg-card px-3.5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
                    >
                      Ubah
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-border lg:hidden">
        {sortedMenus.map((menu) => {
          const isAvailable = menu.aktif !== false
          const statusLabel = isAvailable ? 'Tersedia' : 'Habis'

          return (
            <li key={menu.id}>
              <button
                type="button"
                onClick={() => onEdit?.(menu)}
                aria-label={`Ubah ${menu.name}. ${formatRupiah(menu.price)}, ${menu.kategori}. Status ${statusLabel}.`}
                className={cn(
                  'group flex h-[72px] w-full items-center justify-between gap-3 px-4 text-left transition-colors hover:bg-background/70',
                  !isAvailable && 'bg-[var(--menu-unavailable-row)]',
                )}
              >
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      'block truncate text-base font-semibold',
                      isAvailable ? 'text-foreground' : 'text-muted-foreground',
                    )}
                  >
                    {menu.name}
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-muted-foreground tabular-nums">
                    {formatRupiah(menu.price)}
                    <span aria-hidden="true" className="px-1.5">
                      ·
                    </span>
                    {menu.kategori}
                  </span>
                </span>

                <span
                  className={cn(
                    'inline-flex min-h-7 shrink-0 items-center rounded-full px-2.5 text-xs font-semibold',
                    isAvailable
                      ? 'bg-[var(--menu-success-soft)] text-[var(--menu-success)]'
                      : 'bg-[var(--menu-warning-soft)] text-[var(--menu-warning)]',
                  )}
                >
                  {statusLabel}
                </span>
                <ChevronRight
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                />
              </button>
            </li>
          )
        })}
      </ul>

          <p className="border-t border-border px-4 py-3 text-xs font-medium text-muted-foreground sm:px-5">
            Menampilkan {menus.length} dari {total} menu
          </p>
        </div>
      </div>
    </section>
  )
}

export default MenuTable
