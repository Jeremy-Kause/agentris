import { useRef, useState } from 'react'
import { useAlert } from '@/hooks/useAlert'
import { useRiwayat } from './useRiwayat'

const UNDO_DELAY_MS = 5000

export function useRiwayatPage() {
  const { alert, showSuccess, showError, clearAlert } = useAlert()
  const [editingTx, setEditingTx] = useState(null)
  const [queuedDelete, setQueuedDelete] = useState(null)
  const [toastVisible, setToastVisible] = useState(false)
  const undoTimerRef = useRef(null)
  const riwayat = useRiwayat()

  const handleOpenEdit = (row) => {
    const editable = riwayat.getEditableTransaction(row)
    if (editable) setEditingTx(editable)
  }

  const handleSaveIncome = async (transaksiId, payload) => {
    const result = await riwayat.updateIncomeNota(transaksiId, payload)
    if (!result.ok) {
      showError(result.error || 'Gagal menyimpan perubahan nota')
      return
    }
    setEditingTx(null)
    showSuccess('Nota diperbarui')
  }

  const handleSaveExpense = async (id, payload) => {
    const result = await riwayat.updateExpense(id, payload)
    if (!result.ok) {
      showError(result.error || 'Gagal menyimpan perubahan pengeluaran')
      return
    }
    setEditingTx(null)
    showSuccess('Pengeluaran diperbarui')
  }

  const commitDelete = async (tx) => {
    const isIncome = tx.tipe === 'pemasukan'
    const result = isIncome
      ? await riwayat.deleteIncomeNota(tx.transaksiId)
      : await riwayat.deleteExpense(tx.id)

    if (!result.ok) {
      showError(result.error || 'Gagal menghapus transaksi')
    }
  }

  const handleDelete = (tx) => {
    setEditingTx(null)
    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current)
      if (queuedDelete) void commitDelete(queuedDelete)
    }
    setQueuedDelete(tx)
    setToastVisible(true)
    undoTimerRef.current = setTimeout(() => {
      undoTimerRef.current = null
      void commitDelete(tx).finally(() => {
        setQueuedDelete(null)
        setToastVisible(false)
      })
    }, UNDO_DELAY_MS)
  }

  const undoDelete = () => {
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
    undoTimerRef.current = null
    setQueuedDelete(null)
    setToastVisible(false)
  }

  const dismissUndoToast = () => setToastVisible(false)

  return {
    ...riwayat,
    alert,
    clearAlert,
    editingTx,
    queuedDelete,
    undoToastTransaction: toastVisible ? queuedDelete : null,
    closeEdit: () => setEditingTx(null),
    handleOpenEdit,
    handleSaveIncome,
    handleSaveExpense,
    handleDelete,
    undoDelete,
    dismissUndoToast,
  }
}
