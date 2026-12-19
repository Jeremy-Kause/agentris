import { useEffect, useState } from 'react'
import {
  createPengeluaranRequest,
  createPenjualanRequest,
  deletePenjualanRequest,
} from '@/apis/catatanApi'
import { runMutation } from '@/hooks/useRemoteData'
import { getTodayLocalDate } from '@/utils/date'
import { formatRupiah } from '@/utils/formatRupiah'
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
          showNotice({ type: 'success', message: 'Pesanan berhasil diurungkan.' })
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
    showNotice({
      type: 'success',
      message: `Pengeluaran ${formatRupiah(saved.data?.totalBelanja ?? payload.total)} tersimpan.`,
      actions: [{ label: 'Lihat di Riwayat', to: '/riwayat' }],
    })
    return true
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
