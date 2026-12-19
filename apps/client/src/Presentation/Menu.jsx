import { useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import Search from '@/components/common/Search'
import MenuCategoryFilters from '@/components/menu/MenuCategoryFilters'
import MenuFormModal from '@/components/menu/MenuFormModal'
import MenuNotice from '@/components/menu/MenuNotice'
import MenuStatusFilter from '@/components/menu/MenuStatusFilter'
import MenuTable from '@/components/menu/MenuTable'
import PageLayout from '@/components/layout/PageLayout'
import { useMenuManagement } from '@/hooks/useMenuManagement'
import './MenuPage.css'

function MenuPage() {
  const [modalState, setModalState] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [notice, setNotice] = useState(null)
  const noticeId = useRef(0)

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
    addMenu,
    updateMenu,
    setMenuActive,
    savingMenuIds,
    deleteMenu,
    reload,
  } = useMenuManagement()

  const showNotice = (type, message, action = null) => {
    noticeId.current += 1
    setNotice({ id: noticeId.current, type, message, action })
  }

  const handleSaveMenu = async ({ id, ...payload }) => {
    const result = id ? await updateMenu(id, payload) : await addMenu(payload)

    if (!result.ok) return result

    setModalState(null)
    setPendingDelete(null)
    showNotice(
      'success',
      id
        ? 'Menu “' + result.data.name + '” berhasil diperbarui.'
        : 'Menu “' + result.data.name + '” berhasil ditambahkan.',
    )
    return result
  }

  const handleSetMenuActive = async (menu, nextActive) => {
    const result = await setMenuActive(menu, nextActive)
    if (!result.ok) {
      showNotice(
        'error',
        result.error || 'Ketersediaan menu belum tersimpan.',
        {
          label: 'Ulangi',
          onClick: () => {
            setNotice(null)
            handleSetMenuActive(menu, nextActive)
          },
        },
      )
      return result
    }

    const previousActive = !nextActive
    showNotice(
      'success',
      nextActive
        ? '“' + menu.name + '” tersedia di halaman Catat.'
        : '“' + menu.name + '” ditandai Habis.',
      {
        label: 'Urungkan',
        onClick: () => handleUndoMenuActive(menu, previousActive),
      },
    )
    return result
  }

  const handleUndoMenuActive = async (menu, nextActive) => {
    setNotice(null)
    const result = await setMenuActive(menu, nextActive)
    if (!result.ok) {
      showNotice('error', result.error || 'Perubahan belum bisa diurungkan.', {
        label: 'Ulangi',
        onClick: () => handleUndoMenuActive(menu, nextActive),
      })
      return result
    }

    showNotice(
      'success',
      'Perubahan ketersediaan “' + menu.name + '” diurungkan.',
    )
    return result
  }

  const handleDeactivateInstead = async (menu) => {
    const result = await setMenuActive(menu, false)
    if (!result.ok) {
      showNotice('error', result.error || 'Menu belum bisa ditandai Habis.', {
        label: 'Ulangi',
        onClick: () => handleDeactivateInstead(menu),
      })
      return result
    }

    setPendingDelete(null)
    setModalState(null)
    showNotice('success', '“' + menu.name + '” ditandai Habis.')
    return result
  }

  const handleConfirmDelete = async (menu) => {
    const result = await deleteMenu(menu.id)
    if (!result.ok) {
      showNotice('error', result.error || 'Menu belum bisa dihapus.', {
        label: 'Ulangi',
        onClick: () => handleConfirmDelete(menu),
      })
      return result
    }

    setPendingDelete(null)
    setModalState(null)
    showNotice(
      'success',
      result.data?.deleted === false
        ? '“' + menu.name + '” sudah pernah terjual, jadi ditandai Habis agar riwayat tetap utuh.'
        : 'Menu “' + menu.name + '” dihapus.',
    )
    return result
  }

  const openNewMenu = () => {
    setPendingDelete(null)
    setModalState({ menu: null })
  }

  return (
    <PageLayout
      mainClassName="menu-page"
      overlay={
        <>
          <MenuNotice notice={notice} onClose={() => setNotice(null)} />

          {modalState && (
            <MenuFormModal
              key={modalState.menu?.id ?? 'new-menu'}
              menu={modalState.menu}
              categories={allCategories}
              pendingDelete={pendingDelete}
              onClose={() => {
                setModalState(null)
                setPendingDelete(null)
              }}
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
      <div className="space-y-5 sm:space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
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

        <section aria-label="Pencarian dan filter menu" className="space-y-3">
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
            hasActiveFilters={hasActiveFilters}
            onReset={resetFilters}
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
          onEdit={(menu) => setModalState({ menu })}
        />
      </div>
    </PageLayout>
  )
}

export default MenuPage
