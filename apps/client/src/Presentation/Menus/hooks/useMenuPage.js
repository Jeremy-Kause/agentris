import { useRef, useState } from 'react'
import { useMenuManagement } from './useMenuManagement'

export function useMenuPage() {
  const [modalState, setModalState] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [notice, setNotice] = useState(null)
  const noticeId = useRef(0)

  const menuManagement = useMenuManagement()
  const {
    addMenu,
    updateMenu,
    setMenuActive,
    deleteMenu,
  } = menuManagement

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
        ? `Menu “${result.data.name}” berhasil diperbarui.`
        : `Menu “${result.data.name}” berhasil ditambahkan.`,
    )
    return result
  }

  async function handleSetMenuActive(menu, nextActive) {
    const result = await setMenuActive(menu, nextActive)
    if (!result.ok) {
      showNotice('error', result.error || 'Ketersediaan menu belum tersimpan.', {
        label: 'Ulangi',
        onClick: () => {
          setNotice(null)
          handleSetMenuActive(menu, nextActive)
        },
      })
      return result
    }

    const previousActive = !nextActive
    showNotice(
      'success',
      nextActive
        ? `“${menu.name}” tersedia di halaman Catat.`
        : `“${menu.name}” ditandai Habis.`,
      {
        label: 'Urungkan',
        onClick: () => handleUndoMenuActive(menu, previousActive),
      },
    )
    return result
  }

  async function handleUndoMenuActive(menu, nextActive) {
    setNotice(null)
    const result = await setMenuActive(menu, nextActive)
    if (!result.ok) {
      showNotice('error', result.error || 'Perubahan belum bisa diurungkan.', {
        label: 'Ulangi',
        onClick: () => handleUndoMenuActive(menu, nextActive),
      })
      return result
    }

    showNotice('success', `Perubahan ketersediaan “${menu.name}” diurungkan.`)
    return result
  }

  async function handleDeactivateInstead(menu) {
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
    showNotice('success', `“${menu.name}” ditandai Habis.`)
    return result
  }

  async function handleConfirmDelete(menu) {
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
        ? `“${menu.name}” sudah pernah terjual, jadi ditandai Habis agar riwayat tetap utuh.`
        : `Menu “${menu.name}” dihapus.`,
    )
    return result
  }

  const openNewMenu = () => {
    setPendingDelete(null)
    setModalState({ menu: null })
  }

  const openEditMenu = (menu) => setModalState({ menu })

  const closeMenuModal = () => {
    setModalState(null)
    setPendingDelete(null)
  }

  return {
    ...menuManagement,
    modalState,
    pendingDelete,
    setPendingDelete,
    notice,
    clearNotice: () => setNotice(null),
    openNewMenu,
    openEditMenu,
    closeMenuModal,
    handleSaveMenu,
    handleSetMenuActive,
    handleDeactivateInstead,
    handleConfirmDelete,
  }
}
