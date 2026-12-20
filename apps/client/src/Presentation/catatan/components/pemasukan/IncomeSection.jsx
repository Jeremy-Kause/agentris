import { useId, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '@/components/common/EmptyState'
import FilterChips from '@/components/common/FilterChips'
import Search from '@/components/common/Search'
import { useAuth } from '@/hooks/useAuth'
import { useMenus } from '@/hooks/useMenus'
import { useBasket } from '@/Presentation/catatan/hooks/useBasket'
import { DEFAULT_CHANNEL } from '@/utils/channels'
import { getTodayLocalDate } from '@/utils/date'
import { formatRupiah } from '@/utils/formatRupiah'
import SheetDialog from '@/components/common/SheetDialog'
import Basket from './Basket'
import BasketBar from './BasketBar'
import MenuItems from './MenuItems'

function IncomeSection({ onSubmit, onInteract, onNotice }) {
  const { activeMenus, loading, error } = useMenus()
  const { user } = useAuth()

  const categories = useMemo(
    () => [
      'Semua',
      ...Array.from(
        new Set(activeMenus.map((item) => item.kategori).filter(Boolean)),
      ),
    ],
    [activeMenus],
  )

  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('Semua')
  const [transactionDate, setTransactionDate] = useState(getTodayLocalDate)
  const [orderSource, setOrderSource] = useState(DEFAULT_CHANNEL)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isBasketOpen, setIsBasketOpen] = useState(false)
  const basketTitleId = useId()
  const basket = useBasket(activeMenus)

  const effectiveCategory = categories.includes(activeCategory)
    ? activeCategory
    : 'Semua'

  const filteredMenus = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()
    return activeMenus.filter((item) => {
      if (
        effectiveCategory !== 'Semua' &&
        item.kategori !== effectiveCategory
      ) {
        return false
      }
      if (
        normalizedQuery &&
        !item.name.toLowerCase().includes(normalizedQuery)
      ) {
        return false
      }
      return true
    })
  }, [activeMenus, effectiveCategory, searchQuery])

  const handleIncrease = (id) => {
    onInteract?.()
    basket.increase(id)
  }

  const handleDecrease = (id) => {
    onInteract?.()
    basket.decrease(id)
  }

  const handleConfirmOrder = async () => {
    if (basket.items.length === 0 || !transactionDate) {
      onNotice?.({
        type: 'error',
        message: !transactionDate
          ? 'Pilih tanggal transaksi sebelum menyimpan.'
          : 'Pilih menu dulu.',
      })
      return
    }

    setIsSubmitting(true)
    const savedTotal = basket.totalPrice
    const snapshot = {
      quantities: basket.quantities,
      orderSource,
      transactionDate,
    }

    try {
      const saved = await onSubmit?.({
        tanggal: transactionDate,
        sumberPesanan: orderSource,
        items: basket.items.map((item) => ({
          menuId: item.id,
          quantity: item.quantity,
        })),
      })

      if (saved?.ok) {
        basket.reset()
        setOrderSource(DEFAULT_CHANNEL)
        setIsBasketOpen(false)
        onNotice?.({
          type: 'success',
          message: `Pesanan ${formatRupiah(savedTotal)} tersimpan`,
          actions: [
            ...(saved.undo
              ? [
                  {
                    label: 'Urungkan',
                    onClick: async () => {
                      const result = await saved.undo()
                      if (result?.ok !== false) {
                        basket.restore(snapshot.quantities)
                        setOrderSource(snapshot.orderSource)
                        setTransactionDate(snapshot.transactionDate)
                      }
                    },
                  },
                ]
              : []),
            { label: 'Lihat di Riwayat', to: '/riwayat' },
          ],
        })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReset = () => {
    const previousQuantities = basket.quantities
    basket.reset()
    setIsBasketOpen(false)
    onNotice?.({
      type: 'success',
      message: 'Pesanan dikosongkan',
      actions: [
        {
          label: 'Urungkan',
          onClick: () => basket.restore(previousQuantities),
        },
      ],
    })
  }

  const basketProps = {
    items: basket.items,
    totalItems: basket.totalItems,
    totalPrice: basket.totalPrice,
    orderSource,
    onOrderSourceChange: setOrderSource,
    transactionDate,
    onTransactionDateChange: setTransactionDate,
    isSubmitting,
    onConfirm: handleConfirmOrder,
    onReset: handleReset,
  }

  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="flex min-h-0 flex-col gap-3 sm:gap-4 lg:col-span-2 lg:h-full">
        <div className="shrink-0">
          <Search
            value={searchQuery}
            placeholder="Cari nama menu…"
            onChange={(value) => {
              onInteract?.()
              setSearchQuery(value)
            }}
            className="w-full sm:w-full md:w-full [&_input]:h-12 [&_input]:rounded-xl [&_input]:border-input [&_input]:pr-11 [&_input]:pl-11 [&_input]:text-base [&_input]:focus:border-input"
          />
        </div>

        <div className="relative shrink-0 max-sm:-mx-4">
          <FilterChips
            items={categories.map((category) => ({
              label: category === 'Semua' ? 'Semua kategori' : category,
              value: category,
            }))}
            value={effectiveCategory}
            onChange={setActiveCategory}
            ariaLabel="Filter kategori menu"
            className="max-sm:px-4 max-sm:pr-10 [&_[role=tab]]:h-10 [&_[role=tab]]:px-4 [&_[role=tab]]:font-semibold sm:[&_[role=tab]]:h-9"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-r from-transparent to-background sm:hidden"
          />
        </div>

        <div className="min-h-0 flex-1">
          {error || loading ? (
            <EmptyState message={error || 'Memuat daftar menu...'} />
          ) : activeMenus.length === 0 ? (
            <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/60 p-6 text-center">
              <p className="max-w-md text-base text-muted-foreground">
                Belum ada menu aktif.
              </p>
              {user?.role === 'owner' ? (
                <Link
                  to="/menu"
                  className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Kelola menu
                </Link>
              ) : (
                <p className="mt-2 text-sm font-medium text-foreground">
                  Minta pemilik menambahkan menu.
                </p>
              )}
            </div>
          ) : (
            <MenuItems
              items={filteredMenus}
              quantities={basket.quantities}
              onAdd={handleIncrease}
              onIncrease={handleIncrease}
              onDecrease={handleDecrease}
            />
          )}
        </div>
      </div>

      <div className="hidden min-h-0 lg:col-span-1 lg:block lg:h-full">
        <Basket {...basketProps} className="h-full" />
      </div>

      {basket.totalItems > 0 && (
        <BasketBar
          totalItems={basket.totalItems}
          totalPrice={basket.totalPrice}
          onOpen={() => setIsBasketOpen(true)}
        />
      )}

      {isBasketOpen && (
        <SheetDialog
          labelledBy={basketTitleId}
          onClose={() => setIsBasketOpen(false)}
          className="catatan-dialog p-0 sm:max-w-lg"
        >
          <Basket
            {...basketProps}
            titleId={basketTitleId}
            onClose={() => setIsBasketOpen(false)}
            className="h-auto max-h-[92dvh] min-h-0 rounded-none border-0 p-0 shadow-none"
          />
        </SheetDialog>
      )}
    </div>
  )
}

export default IncomeSection
