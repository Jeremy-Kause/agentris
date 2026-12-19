import { useRef, useState } from 'react'
import { useAlert } from '@/hooks/useAlert'
import { useRiwayat } from './useRiwayat'

export function useRiwayatPage() {
  const { alert, showSuccess, showError, clearAlert } = useAlert()
  const [editingTx, setEditingTx] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [queuedDelete, setQueuedDelete] = useState(null)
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
    showSuccess('Nota berhasil diperbarui')
  }

  const handleSaveExpense = async (id, payload) => {
    const result = await riwayat.updateExpense(id, payload)
    if (!result.ok) {
      showError(result.error || 'Gagal menyimpan perubahan pengeluaran')
      return
    }
    setEditingTx(null)
    showSuccess('Pengeluaran berhasil diperbarui')
  }

  const commitDelete = async (tx) => {
    const isIncome = tx.tipe === 'pemasukan'
    const result = isIncome
      ? await riwayat.deleteIncomeNota(tx.transaksiId)
      : await riwayat.deleteExpense(tx.id)

    if (!result.ok) {
      showError(result.error || 'Gagal menghapus transaksi')
      return
    }

    setPendingDelete(null)
    setEditingTx(null)
    showSuccess(isIncome ? 'Nota berhasil dihapus' : 'Pengeluaran berhasil dihapus')
  }

  const handleConfirmDelete = (tx) => {
    setPendingDelete(null)
    setEditingTx(null)
    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current)
      if (queuedDelete) void commitDelete(queuedDelete)
    }
    setQueuedDelete(tx)
    undoTimerRef.current = setTimeout(() => {
      undoTimerRef.current = null
      void commitDelete(tx).finally(() => setQueuedDelete(null))
    }, 5000)
  }

  const undoDelete = () => {
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
    undoTimerRef.current = null
    setQueuedDelete(null)
    showSuccess('Penghapusan dibatalkan')
  }

  return {
    ...riwayat,
    alert,
    clearAlert,
    editingTx,
    pendingDelete,
    queuedDelete,
    setPendingDelete,
    closeEdit: () => setEditingTx(null),
    handleOpenEdit,
    handleSaveIncome,
    handleSaveExpense,
    handleConfirmDelete,
    undoDelete,
  }
}
