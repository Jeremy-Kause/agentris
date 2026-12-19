import { UserPlus } from 'lucide-react'
import AccountList from '@/Presentation/Akun/components/AccountList'
import StaffFormModal from '@/Presentation/Akun/components/StaffFormModal'
import PageHeader from '@/components/common/PageHeader'
import Toast from '@/components/common/Toast'
import PageLayout from '@/components/layout/PageLayout'
import { useAkunPage } from '../hooks/useAkunPage'

function AkunPage() {
  const {
    alert,
    clearAlert,
    currentUserId,
    users,
    loading,
    error,
    formOpen,
    openForm,
    closeForm,
    handleSaveStaff,
  } = useAkunPage()

  return (
    <PageLayout
      overlay={
        <>
          <Toast alert={alert} onClose={clearAlert} />
          {formOpen && <StaffFormModal onClose={closeForm} onSave={handleSaveStaff} />}
        </>
      }
    >
      <PageHeader
        title="Kelola Akun"
        actions={
          <button
            type="button"
            onClick={openForm}
            className="inline-flex items-center gap-2 rounded-xl bg-primary pointer-coarse:min-h-11 px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:text-base cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
            <span>Tambah Akun Staf</span>
          </button>
        }
      >
        <p className="text-sm text-muted-foreground sm:text-base">
          Hanya akun di daftar ini yang bisa masuk. Staf bisa mencatat transaksi, tetapi tidak bisa
          mengelola menu atau akun.
        </p>
      </PageHeader>

      <AccountList users={users} loading={loading} error={error} currentUserId={currentUserId} />
    </PageLayout>
  )
}

export default AkunPage
