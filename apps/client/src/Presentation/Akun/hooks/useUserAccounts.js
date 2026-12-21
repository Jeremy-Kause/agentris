import { createStaffRequest, getUsersRequest } from '@/apis/userApi'
import { runMutation, useRemoteData } from '@/hooks/useRemoteData'

const EMPTY = []
const fetchNone = async () => EMPTY

// GET /users khusus pemilik, jadi akun staf tidak perlu memintanya.
export function useUserAccounts(isOwner) {
  const { data, loading, error, reload } = useRemoteData(
    isOwner ? getUsersRequest : fetchNone,
    'users',
    EMPTY,
  )

  const addStaff = async (payload) => {
    const result = await runMutation(
      () => createStaffRequest(payload),
      'Gagal membuat akun staf',
    )
    if (result.ok) reload()
    return result
  }

  return { users: data, loading, error, reload, addStaff }
}
