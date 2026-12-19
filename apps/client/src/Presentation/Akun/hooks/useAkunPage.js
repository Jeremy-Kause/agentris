import { useState } from 'react'
import { useAlert } from '@/hooks/useAlert'
import { useAuth } from '@/hooks/useAuth'
import { useUserAccounts } from './useUserAccounts'

export function useAkunPage() {
  const { user } = useAuth()
  const { alert, showSuccess, clearAlert } = useAlert()
  const { users, loading, error, addStaff } = useUserAccounts()
  const [formOpen, setFormOpen] = useState(false)

  const handleSaveStaff = async (payload) => {
    const result = await addStaff(payload)
    if (result.ok) {
      setFormOpen(false)
      showSuccess(`Akun staf "${result.data.nama}" berhasil dibuat`)
    }
    return result
  }

  return {
    alert,
    clearAlert,
    currentUserId: user?.id,
    users,
    loading,
    error,
    formOpen,
    openForm: () => setFormOpen(true),
    closeForm: () => setFormOpen(false),
    handleSaveStaff,
  }
}
