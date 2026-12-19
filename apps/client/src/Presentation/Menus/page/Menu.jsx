import { Plus } from 'lucide-react'
import Search from '@/components/common/Search'
import PageLayout from '@/components/layout/PageLayout'
import MenuCategoryFilters from '@/Presentation/Menus/components/MenuCategoryFilters'
import MenuFormModal from '@/Presentation/Menus/components/MenuFormModal'
import MenuNotice from '@/Presentation/Menus/components/MenuNotice'
import MenuStatusFilter from '@/Presentation/Menus/components/MenuStatusFilter'
import MenuTable from '@/Presentation/Menus/components/MenuTable'
import { useMenuPage } from '../hooks/useMenuPage'
import '../styles/MenuPage.css'

function MenuPage() {
  const {
    loading,
    error,
    menus,
    total,
    allCategories,
    categoryTabs,
    statusCounts,
    categoryCounts,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    statusFilter,
    setStatusFilter,
    hasActiveFilters,
    resetFilters,
    savingMenuIds,
    reload,
    modalState,
    pendingDelete,
    setPendingDelete,
    notice,
    clearNotice,
    openNewMenu,
    openEditMenu,
    closeMenuModal,
    handleSaveMenu,
    handleSetMenuActive,
    handleDeactivateInstead,
    handleConfirmDelete,
  } = useMenuPage()

  return (
    <PageLayout
      fullHeight
      mainClassName="menu-page"
      overlay={
        <>
          <MenuNotice notice={notice} onClose={clearNotice} />

          {modalState && (
            <MenuFormModal
              key={modalState.menu?.id ?? 'new-menu'}
              menu={modalState.menu}
              categories={allCategories}
              pendingDelete={pendingDelete}
              onClose={closeMenuModal}
              onSave={handleSaveMenu}
              onRequestDelete={(menu) => setPendingDelete(menu)}
              onCancelDelete={() => setPendingDelete(null)}
              onDeactivateInstead={handleDeactivateInstead}
              onConfirmDelete={handleConfirmDelete}
            />
          )}
        </>
      }
    >
      <div className="flex min-h-0 flex-1 flex-col gap-4 sm:gap-5">
        <header className="flex shrink-0 flex-wrap items-center justify-end gap-4 sm:justify-between">
          <div className="hidden min-w-0 sm:block">
            <h1 className="font-brand text-2xl font-extrabold tracking-tight text-foreground sm:text-[2rem]">
              Kelola Menu
            </h1>
            <p className="mt-1 text-sm text-muted-foreground sm:text-base">
              Atur menu yang tersedia di halaman Catat.
            </p>
          </div>

          <button
            type="button"
            onClick={openNewMenu}
            aria-label="Tambah menu"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-primary px-3.5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 sm:px-4 sm:text-base"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            <span className="sm:hidden">Tambah</span>
            <span className="hidden sm:inline">Tambah menu</span>
          </button>
        </header>

        <section aria-label="Pencarian dan filter menu" className="shrink-0 space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <MenuStatusFilter
              value={statusFilter}
              counts={statusCounts}
              onChange={setStatusFilter}
            />
            <Search
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Cari menu, kategori, atau kode..."
              className="menu-search w-full sm:max-w-sm"
            />
          </div>

          <MenuCategoryFilters
            categories={categoryTabs}
            counts={categoryCounts}
            value={categoryFilter}
            onChange={setCategoryFilter}
          />
        </section>

        <MenuTable
          menus={menus}
          total={total}
          loading={loading}
          error={error}
          searchQuery={searchQuery}
          hasActiveFilters={hasActiveFilters}
          savingMenuIds={savingMenuIds}
          onRetry={reload}
          onResetFilters={resetFilters}
          onAddMenu={openNewMenu}
          onToggleActive={handleSetMenuActive}
          onEdit={openEditMenu}
        />
      </div>
    </PageLayout>
  )
}

export default MenuPage
