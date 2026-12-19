import { useEffect, useMemo, useRef, useState } from 'react'
import {
  createMenuRequest,
  deleteMenuRequest,
  updateMenuRequest,
} from '@/apis/menuApi'
import { useMenus } from '@/hooks/useMenus'
import { runMutation } from '@/hooks/useRemoteData'

const EMPTY = []

export function useMenuManagement() {
  const { menus, loading, error, reload } = useMenus()
  const cachedMenus = useRef(EMPTY)
  const hasLoadedCatalog = useRef(false)
  const pendingIds = useRef(new Set())
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('Semua')
  const [statusFilter, setStatusFilter] = useState('semua')
  const [activeOverrides, setActiveOverrides] = useState({})
  const [savingMenuIds, setSavingMenuIds] = useState(new Set())

  // useRemoteData clears its visible data while a reload is in flight. Keep the
  // last successful catalog available so a save doesn't empty the list briefly.
  useEffect(() => {
    if (!loading && !error) {
      cachedMenus.current = menus
      hasLoadedCatalog.current = true
    }
  }, [menus, loading, error])

  const catalogMenus = loading || error ? cachedMenus.current : menus

  useEffect(() => {
    if (loading || error) return

    setActiveOverrides((previous) => {
      let changed = false
      const next = { ...previous }

      for (const menu of menus) {
        if (
          Object.hasOwn(next, menu.id) &&
          (menu.aktif !== false) === next[menu.id]
        ) {
          delete next[menu.id]
          changed = true
        }
      }

      return changed ? next : previous
    })
  }, [menus, loading, error])

  const visibleCatalog = useMemo(
    () =>
      catalogMenus.map((menu) =>
        Object.hasOwn(activeOverrides, menu.id)
          ? { ...menu, aktif: activeOverrides[menu.id] }
          : menu,
      ),
    [catalogMenus, activeOverrides],
  )

  const categories = useMemo(
    () =>
      Array.from(
        new Set(visibleCatalog.map((item) => item.kategori).filter(Boolean)),
      ),
    [visibleCatalog],
  )

  const categoryTabs = useMemo(() => ['Semua', ...categories], [categories])

  const effectiveCategory = categoryTabs.includes(categoryFilter)
    ? categoryFilter
    : 'Semua'

  const statusCounts = useMemo(() => {
    const inCategory = visibleCatalog.filter(
      (item) => effectiveCategory === 'Semua' || item.kategori === effectiveCategory,
    )
    const tersedia = inCategory.filter((item) => item.aktif !== false).length
    return {
      semua: inCategory.length,
      tersedia,
      habis: inCategory.length - tersedia,
    }
  }, [visibleCatalog, effectiveCategory])

  const categoryCounts = useMemo(() => {
    const counts = Object.create(null)
    counts.Semua = visibleCatalog.length
    for (const menu of visibleCatalog) {
      if (menu.kategori) counts[menu.kategori] = (counts[menu.kategori] || 0) + 1
    }
    return counts
  }, [visibleCatalog])

  const filteredMenus = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return visibleCatalog.filter((item) => {
      if (
        effectiveCategory !== 'Semua' &&
        item.kategori !== effectiveCategory
      ) {
        return false
      }
      if (statusFilter === 'tersedia' && item.aktif === false) {
        return false
      }
      if (statusFilter === 'habis' && item.aktif !== false) {
        return false
      }
      if (query) {
        const name = (item.name || '').toLowerCase()
        const id = (item.id || '').toLowerCase()
        const kategori = (item.kategori || '').toLowerCase()
        if (
          !name.includes(query) &&
          !id.includes(query) &&
          !kategori.includes(query)
        ) {
          return false
        }
      }
      return true
    })
  }, [visibleCatalog, effectiveCategory, statusFilter, searchQuery])

  const hasActiveFilters =
    effectiveCategory !== 'Semua' ||
    statusFilter !== 'semua' ||
    searchQuery.trim().length > 0

  const resetFilters = () => {
    setCategoryFilter('Semua')
    setStatusFilter('semua')
    setSearchQuery('')
  }

  const withReload = async (request, fallbackMessage) => {
    const result = await runMutation(request, fallbackMessage)
    if (result.ok) reload()
    return result
  }

  const addMenu = (payload) =>
    withReload(() => createMenuRequest(payload), 'Gagal menambahkan menu')

  const updateMenu = (id, updates) =>
    withReload(() => updateMenuRequest(id, updates), 'Gagal memperbarui menu')

  const setMenuActive = async (menu, aktif) => {
    if (pendingIds.current.has(menu.id)) {
      return { ok: false, error: 'Perubahan ketersediaan sedang disimpan.' }
    }

    const hadPreviousOverride = Object.hasOwn(activeOverrides, menu.id)
    const previousOverride = activeOverrides[menu.id]
    const nextPending = new Set(pendingIds.current)
    nextPending.add(menu.id)
    pendingIds.current = nextPending
    setSavingMenuIds(nextPending)
    setActiveOverrides((previous) => ({ ...previous, [menu.id]: aktif }))

    const result = await runMutation(
      () => updateMenuRequest(menu.id, { aktif }),
      'Gagal memperbarui ketersediaan menu',
    )

    if (!result.ok) {
      setActiveOverrides((previous) => {
        const next = { ...previous }
        if (hadPreviousOverride) {
          next[menu.id] = previousOverride
        } else {
          delete next[menu.id]
        }
        return next
      })
    }

    const settledPending = new Set(pendingIds.current)
    settledPending.delete(menu.id)
    pendingIds.current = settledPending
    setSavingMenuIds(settledPending)

    if (result.ok) reload()
    return result
  }

  const deleteMenu = (id) =>
    withReload(() => deleteMenuRequest(id), 'Gagal menghapus menu')

  return {
    loading: loading && !hasLoadedCatalog.current,
    error,
    menus: filteredMenus,
    total: visibleCatalog.length,
    allCategories: categories,
    categoryTabs,
    statusCounts,
    categoryCounts,
    searchQuery,
    setSearchQuery,
    categoryFilter: effectiveCategory,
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
  }
}
