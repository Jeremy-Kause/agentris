import { useSearchParams } from 'react-router-dom'
import ChangePasswordDialog from '@/Presentation/Akun/components/ChangePasswordDialog'
import ProfilTab from '@/Presentation/Akun/components/ProfilTab'
import StaffFormModal from '@/Presentation/Akun/components/StaffFormModal'
import StafTab from '@/Presentation/Akun/components/StafTab'
import PanduanContent from '@/Presentation/Panduan/components/PanduanContent'
import PillBar from '@/components/common/PillBar'
import Toast from '@/components/common/Toast'
import PageLayout from '@/components/layout/PageLayout'
import { useAkunPage } from '../hooks/useAkunPage'

function AkunPage() {
  const page = useAkunPage()
  const [searchParams, setSearchParams] = useSearchParams()
  const isOwner = page.user?.role === 'owner'

  const tabs = [
    { label: 'Akun saya', value: 'saya' },
    ...(isOwner ? [{ label: 'Akun staf', value: 'staf' }] : []),
    { label: 'Panduan', value: 'panduan' },
  ]
  const requested = searchParams.get('tab')
  const tab = tabs.some((item) => item.value === requested) ? requested : 'saya'
  const selectTab = (value) => setSearchParams({ tab: value }, { replace: true })

  return (
    <PageLayout
      overlay={
        <>
          <Toast alert={page.alert} onClose={page.clearAlert} />
          {page.formOpen && <StaffFormModal onClose={page.closeForm} onSave={page.handleSaveStaff} />}
          {page.passwordOpen && (
            <ChangePasswordDialog
              onClose={page.closePassword}
              onSave={page.handleChangePassword}
            />
          )}
        </>
      }
    >
      <h1 className="font-brand text-2xl font-extrabold tracking-tight text-foreground sm:text-[2rem]">
        Akun
      </h1>

      <PillBar items={tabs} activeValue={tab} onChange={selectTab} ariaLabel="Bagian akun" className="self-start" />

      <div role="tabpanel" aria-label={tabs.find((item) => item.value === tab).label}>
        {tab === 'saya' && (
          <ProfilTab
            user={page.user}
            logout={page.logout}
            onChangePassword={page.openPassword}
            onOpenGuide={() => selectTab('panduan')}
          />
        )}
        {tab === 'staf' && (
          <StafTab
            users={page.users}
            loading={page.loading}
            error={page.error}
            reload={page.reload}
            currentUserId={page.currentUserId}
            onAdd={page.openForm}
          />
        )}
        {tab === 'panduan' && <PanduanContent />}
      </div>
    </PageLayout>
  )
}

export default AkunPage
