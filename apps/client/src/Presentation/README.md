# Frontend page map

Page dependencies were inventoried before moving page-owned files. Keep one
page.jsx per route, with implementation details beside it in components/,
hooks/, and utils/. Shared building blocks stay in src/components, src/hooks,
and src/utils.

## Page-owned files

| Page | Components | Hooks | Utils / styles |
| --- | --- | --- | --- |
| Akun | AccountList, StaffFormModal | useUserAccounts | — |
| Catatan | IncomeSection, income basket/menu components, expense form components | useBasket, useExpenseForm | — |
| Dashboard | RecentTransactions, revenue charts, ReviewSentiment, terlaris components | useDashboard | dashboardChart.js |
| Login | — | useLoginForm | — |
| Menu | menu table, status/category filters, form/delete dialogs, availability switch, notice | useMenuManagement | MenuPage.css |
| Not Found | — | — | — |
| Panduan | GuideExamples, GuideSection | — | — |
| Riwayat | DeleteTransactionDialog, EditTransactionModal, Transaksi | useRiwayat | — |
| Ulasan | review cards, lists, stats, ratings, add/delete dialogs | useUlasan | — |

## Shared dependencies

- Components: auth, chatbot, common, layout, ui, panduan/Onboarding,
  panduan/Emphasis, and transactions/TransaksiList plus
  transactions/TransaksiItem.
- Hooks: useAlert, useAuth, useCatatanData, useChat, useChatBot, useChatDraft,
  useMenus, useOnboarding, useRemoteData, and useUlasanData.
- Utils: authValidation, channels, chatDraft, constants, date, fieldA11y,
  formatRupiah, handleInputChange, panduan, periodFilter, reviews,
  transactionEvents, transactionStats, and user.
- API clients, contexts, library components, and app-level routing remain at
  their existing src locations.

TransaksiList and TransaksiItem are shared by Dashboard and Riwayat.
useCatatanData is shared by Catatan, Dashboard, and Riwayat; useUlasanData is
shared by Dashboard and Ulasan; useMenus is shared by Catatan and Menu. Those
dependencies stay global to avoid page-to-page imports.
