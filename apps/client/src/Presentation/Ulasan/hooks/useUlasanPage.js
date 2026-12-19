import { useState } from 'react'
import { useAlert } from '@/hooks/useAlert'
import { useAuth } from '@/hooks/useAuth'
import { useUlasan } from './useUlasan'
import { SENTIMENT_LABELS } from '../utils/ulasanConfig'

export function useUlasanPage() {
  const { user } = useAuth()
  const { alert, showSuccess, showError, clearAlert } = useAlert()
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState(null)
  const ulasan = useUlasan()

  const handleAddReview = async (payload) => {
    const result = await ulasan.addReview(payload)
    if (!result.ok) return result

    setIsAddOpen(false)
    const label = SENTIMENT_LABELS[result.data.sentimen]
    showSuccess(
      label
        ? `Ulasan ditambahkan (Sentimen: ${label})`
        : 'Ulasan ditambahkan. Sentimen belum dianalisis karena layanan AI belum tersedia.',
    )
    return result
  }

  const handleConfirmDelete = async (id) => {
    const result = await ulasan.deleteReview(id)
    if (!result.ok) {
      showError(result.error)
      return
    }
    setPendingDelete(null)
    showSuccess('Ulasan berhasil dihapus')
  }

  return {
    ...ulasan,
    alert,
    clearAlert,
    canDelete: user?.role === 'owner',
    isAddOpen,
    openAddReview: () => setIsAddOpen(true),
    closeAddReview: () => setIsAddOpen(false),
    pendingDelete,
    setPendingDelete,
    handleAddReview,
    handleConfirmDelete,
  }
}
