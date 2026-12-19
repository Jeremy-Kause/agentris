import { useRef, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useUlasan } from './useUlasan'
import { SENTIMENT_LABELS } from '../utils/ulasanConfig'

const UNDO_TIMEOUT_MS = 5000

export function useUlasanPage() {
  const { user } = useAuth()
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [notice, setNotice] = useState(null)
  const [hiddenIds, setHiddenIds] = useState([])
  const pendingDeleteRef = useRef(null)
  const ulasan = useUlasan({ hiddenIds })

  const showNotice = (next) => {
    setNotice({ id: Date.now() + Math.random(), ...next })
  }

  const clearNotice = () => setNotice(null)

  const restoreHiddenId = (id) => {
    setHiddenIds((prev) => prev.filter((item) => item !== id))
  }

  const commitDelete = async (id) => {
    const result = await ulasan.deleteReview(id)
    if (!result.ok) {
      restoreHiddenId(id)
      showNotice({
        tone: 'error',
        message: result.error || 'Gagal menghapus ulasan',
        persistent: true,
      })
      return
    }
    restoreHiddenId(id)
  }

  const handleAddReview = async (payload) => {
    const result = await ulasan.addReview(payload)
    if (!result.ok) return result

    setIsAddOpen(false)
    const label = SENTIMENT_LABELS[result.data.sentimen]
    if (label) {
      showNotice({
        tone: 'success',
        message: `Ulasan ditambahkan · ${label}`,
      })
    } else {
      showNotice({
        tone: 'warning',
        message: 'Ulasan disimpan, sentimen belum dianalisis',
      })
    }
    return result
  }

  const undoDelete = (id) => {
    if (pendingDeleteRef.current?.id === id) {
      window.clearTimeout(pendingDeleteRef.current.timer)
      pendingDeleteRef.current = null
    }
    restoreHiddenId(id)
    clearNotice()
  }

  const handleRequestDelete = (review) => {
    if (pendingDeleteRef.current) {
      const prev = pendingDeleteRef.current
      window.clearTimeout(prev.timer)
      pendingDeleteRef.current = null
      void commitDelete(prev.id)
    }

    const id = review.id
    setHiddenIds((prev) => (prev.includes(id) ? prev : [...prev, id]))

    const timer = window.setTimeout(() => {
      if (pendingDeleteRef.current?.id === id) {
        pendingDeleteRef.current = null
      }
      void commitDelete(id)
    }, UNDO_TIMEOUT_MS)

    pendingDeleteRef.current = { id, timer }

    showNotice({
      message: 'Ulasan dihapus',
      duration: UNDO_TIMEOUT_MS,
      action: {
        label: 'Urungkan',
        onClick: () => undoDelete(id),
      },
    })
  }

  return {
    ...ulasan,
    notice,
    clearNotice,
    canDelete: user?.role === 'owner',
    isAddOpen,
    openAddReview: () => setIsAddOpen(true),
    closeAddReview: () => setIsAddOpen(false),
    handleAddReview,
    handleRequestDelete,
  }
}
