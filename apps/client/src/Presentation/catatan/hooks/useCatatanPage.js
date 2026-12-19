import { useState } from 'react'
import {
  createPengeluaranRequest,
  createPenjualanRequest,
} from '@/apis/catatanApi'
import { useAlert } from '@/hooks/useAlert'
import { runMutation } from '@/hooks/useRemoteData'

export function useCatatanPage() {
  const [activeTab, setActiveTab] = useState('pemasukan')
  const { alert, showSuccess, showError, clearAlert } = useAlert()

  const handleTabChange = (nextTab) => {
    clearAlert()
    setActiveTab(nextTab)
  }

  const handleConfirmOrder = async (result) => {
    if (!result.ok) {
      showError('Pilih minimal 1 menu dan tanggal transaksi')
      return false
    }

    const saved = await runMutation(
      () => createPenjualanRequest(result.data),
      'Pesanan gagal disimpan',
    )
    if (!saved.ok) {
      showError(saved.error)
      return false
    }
    showSuccess('Pesanan berhasil disimpan')
    return true
  }

  const handleAddExpense = async (result) => {
    if (!result.ok) {
      showError('Lengkapi nama item dan harga pengeluaran')
      return false
    }

    const { tanggal, kategori, items } = result.data
    const saved = await runMutation(
      () => createPengeluaranRequest({ tanggal, kategori, items }),
      'Pengeluaran gagal disimpan',
    )
    if (!saved.ok) {
      showError(saved.error)
      return false
    }
    showSuccess('Pengeluaran berhasil disimpan')
    return true
  }

  return {
    activeTab,
    handleTabChange,
    alert,
    clearAlert,
    handleConfirmOrder,
    handleAddExpense,
  }
}
