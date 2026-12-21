import { useState } from 'react'
import { changePasswordRequest } from '@/apis/userApi'
import { useAlert } from '@/hooks/useAlert'
import { useAuth } from '@/hooks/useAuth'
import { runMutation } from '@/hooks/useRemoteData'
import { useUserAccounts } from './useUserAccounts'

export function useAkunPage() {
  const { user, logout } = useAuth()
  const { alert, showSuccess, clearAlert } = useAlert()
  const { users, loading, error, reload, addStaff } = useUserAccounts(user?.role === 'owner')
  const [formOpen, setFormOpen] = useState(false)
  const [passwordOpen, setPasswordOpen] = useState(false)

  const handleSaveStaff = async (payload) => {
    const result = await addStaff(payload)
    if (result.ok) {
      setFormOpen(false)
      showSuccess(`Akun staf "${result.data.nama}" berhasil dibuat`)
    }
    return result
  }

  const handleChangePassword = async (payload) => {
    const result = await runMutation(
      () => changePasswordRequest(payload),
      'Gagal mengganti password',
    )
    if (result.ok) {
      setPasswordOpen(false)
      showSuccess('Password berhasil diganti. Perangkat lain diminta masuk lagi.')
    }
    return result
  }

  return {
    alert,
    clearAlert,
    user,
    logout,
    currentUserId: user?.id,
    users,
    loading,
    error,
    reload,
    formOpen,
    openForm: () => setFormOpen(true),
    closeForm: () => setFormOpen(false),
    handleSaveStaff,
    passwordOpen,
    openPassword: () => setPasswordOpen(true),
    closePassword: () => setPasswordOpen(false),
    handleChangePassword,
  }
}
