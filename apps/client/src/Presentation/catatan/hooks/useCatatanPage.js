import { useEffect, useState } from 'react'
import {
  createPengeluaranRequest,
  createPenjualanRequest,
  deletePengeluaranRequest,
  deletePenjualanRequest,
} from '@/apis/catatanApi'
import { runMutation } from '@/hooks/useRemoteData'
import { getTodayLocalDate } from '@/utils/date'
import { notifyTransactionsChanged } from '@/utils/transactionEvents'

export function useCatatanPage() {
  const [activeTab, setActiveTab] = useState('pemasukan')
  const [expenseDate, setExpenseDate] = useState(getTodayLocalDate)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    if (!notice) return undefined
    const timer = setTimeout(() => setNotice(null), 5000)
    return () => clearTimeout(timer)
  }, [notice])

  const showNotice = (nextNotice) => setNotice(nextNotice)

  const clearNotice = () => setNotice(null)

  const handleTabChange = (nextTab) => {
    clearNotice()
    setActiveTab(nextTab)
  }

  const handleConfirmOrder = async (payload) => {
    if (!payload?.items?.length || !payload.tanggal) {
      showNotice({
        type: 'error',
        message: 'Pilih menu dan tanggal transaksi sebelum menyimpan.',
      })
      return false
    }

    const saved = await runMutation(
      () => createPenjualanRequest(payload),
      'Pesanan gagal disimpan',
    )
    if (!saved.ok) {
      showNotice({ type: 'error', message: saved.error })
      return false
    }

    notifyTransactionsChanged()
    const transactionId = saved.data?.idTransaksi
    const undo = transactionId
      ? async () => {
          const deleted = await runMutation(
            () => deletePenjualanRequest(transactionId),
            'Pesanan belum bisa diurungkan.',
          )
          if (!deleted.ok) {
            showNotice({ type: 'error', message: deleted.error })
            return deleted
          }

          notifyTransactionsChanged()
          showNotice({ type: 'success', message: 'Pesanan diurungkan' })
          return deleted
        }
      : null

    return { ok: true, undo }
  }

  const handleAddExpense = async (payload) => {
    const saved = await runMutation(
      () => createPengeluaranRequest(payload),
      'Pengeluaran gagal disimpan',
    )
    if (!saved.ok) {
      showNotice({ type: 'error', message: saved.error })
      return false
    }

    notifyTransactionsChanged()
    const recordIds = (saved.data?.records ?? [])
      .map((record) => record?.idPengeluaran)
      .filter(Boolean)

    const undo =
      recordIds.length > 0
        ? async () => {
            const deleted = await runMutation(
              () => Promise.all(recordIds.map((id) => deletePengeluaranRequest(id))),
              'Pengeluaran belum bisa diurungkan.',
            )
            notifyTransactionsChanged()
            if (!deleted.ok) {
              showNotice({ type: 'error', message: deleted.error })
              return deleted
            }

            showNotice({ type: 'success', message: 'Pengeluaran diurungkan' })
            return deleted
          }
        : null

    return {
      ok: true,
      totalBelanja: saved.data?.totalBelanja ?? payload.total,
      undo,
    }
  }

  return {
    activeTab,
    expenseDate,
    setExpenseDate,
    handleTabChange,
    notice,
    showNotice,
    clearNotice,
    handleConfirmOrder,
    handleAddExpense,
  }
}
