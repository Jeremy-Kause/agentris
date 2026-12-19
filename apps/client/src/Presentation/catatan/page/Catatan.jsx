import IncomeSection from '@/Presentation/Catatan/components/pemasukan/IncomeSection'
import ExpenseForm from '@/Presentation/Catatan/components/pengeluaran/ExpenseForm'
import ChatPromptButton from '@/Presentation/ChatBot/components/ChatPromptButton'
import PageHeader from '@/components/common/PageHeader'
import PillBar from '@/components/common/PillBar'
import Toast from '@/components/common/Toast'
import PageLayout from '@/components/layout/PageLayout'
import { useCatatanPage } from '../hooks/useCatatanPage'
import { CATATAN_TABS, CHAT_HINTS } from '../utils/catatanConfig'

function Catatan() {
  const {
    activeTab,
    handleTabChange,
    alert,
    clearAlert,
    handleConfirmOrder,
    handleAddExpense,
  } = useCatatanPage()

  return (
    <PageLayout
      fullHeight
      overlay={<Toast alert={alert} onClose={clearAlert} />}
      // Di desktop kotak catat selalu terlihat, jadi tombol chat tidak perlu menutupi tombol konfirmasi.
      chatButtonClassName="lg:hidden"
    >
      <PageHeader
        title="Catatan"
        actions={
          <PillBar
            items={CATATAN_TABS}
            activeValue={activeTab}
            onChange={handleTabChange}
            ariaLabel="Jenis catatan"
          />
        }
      >
        <ChatPromptButton>
          <span className="font-semibold text-foreground">Catat lewat chat:</span>{' '}
          {CHAT_HINTS[activeTab]}
        </ChatPromptButton>
      </PageHeader>

      {activeTab === 'pemasukan' ? (
        <IncomeSection
          onSubmit={handleConfirmOrder}
          onInteract={clearAlert}
        />
      ) : (
        <div className="flex-1 min-h-0">
          <ExpenseForm onSubmit={handleAddExpense} />
        </div>
      )}
    </PageLayout>
  )
}

export default Catatan
