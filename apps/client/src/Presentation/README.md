# Frontend structure and dependency map

Each route has one page file in its module's `page/` directory. Page-specific
components, hooks, and utilities stay beside that page. Reusable application
components, hooks, and utilities stay in the client root directories.

## Page modules

| Page | Page file | Local components | Local hooks | Local utils / styles |
| --- | --- | --- | --- | --- |
| Akun | `Akun/page/Akun.jsx` | `AccountList`, `StaffFormModal` | `useAkunPage`, `useUserAccounts` | - |
| Catatan | `catatan/page/Catatan.jsx` | `Basket`, `BasketBar`, `CatatanChannelSegments`, `CatatanDateSelect`, `CatatanModeTabs`, `CatatanNotice`, `IncomeSection`, `Menu`, `MenuBasket`, `MenuItems`, `ExpenseForm`, `ExpenseFormFooter`, `ExpenseFormHeader`, `ExpenseItemRow`, `ExpenseSummaryPanel`, `QuickItemChips` | `useCatatanPage`, `useBasket`, `useExpenseForm` | `catatan.css`, `catatanConfig.js`, `expensePrice.js`, `expenseValidation.js` |
| Dashboard | `Dashboard/page/Dashboard.jsx` | `RecentTransactions`, `RevenueAreaChart`, `RevenueBarChart`, `RevenueChart`, `ReviewSentiment`, `Terlaris`, `TerlarisItem`, `TerlarisList` | `useDashboard` | `dashboardChart.js` |
| Login | `Authentication/page/Login.jsx` | - | `useLoginForm` | - |
| Menu | `Menus/page/Menu.jsx` | `DeleteMenuDialog`, `MenuAvailabilitySwitch`, `MenuCategoryFilters`, `MenuFormModal`, `MenuNotice`, `MenuStatusFilter`, `MenuTable` | `useMenuPage`, `useMenuManagement` | `styles/MenuPage.css` |
| Not Found | `NotFound/page/NotFound.jsx` | - | - | - |
| ChatBot (app-wide feature) | - | `AssistantText`, `BubbleChat`, `ChatBot`, `ChatConfirmation`, `ChatDraftForm`, `ChatHistoryStatus`, `ChatInput`, `ChatManualLink`, `ChatMessageList`, `ChatPromptButton`, `ChatQuickEntry`, `ChatSuggestions`, `ChatToggleButton`, `ChatWelcome`, `ChatWindow`, `DraftExpenseRow`, `DraftIncomeRow` | `useChatBot`, `useChatDraft` | `chatDraft.js` |
| Panduan | tab di `Akun/page/Akun.jsx` (`Panduan/components/PanduanContent.jsx`) | `GuideExamples`, `GuideSection` | `usePanduanPage` | `guideContent.js`, `panduanPageConfig.js` |
| Riwayat | `Riwayat/page/Riwayat.jsx` | `DeleteTransactionDialog`, `EditTransactionModal`, `RiwayatBalance`, `RiwayatChannelSegments`, `RiwayatDateSelect`, `RiwayatFilterSheet`, `TransactionDetailSheet`, `TransactionHistory`, `TransactionHistoryRow`, `TransactionUndoToast` | `useRiwayatPage`, `useRiwayat` | `moneyInput.js`, `periodLabel.js`, `transactionHistory.js`, `riwayat.css` |
| Ulasan | `Ulasan/page/Ulasan.jsx` | `AddReviewModal`, `DeleteReviewDialog`, `RatingSummary`, `ReviewCard`, `ReviewList`, `ReviewStats`, `StarRating` | `useUlasanPage`, `useUlasan` | `ulasanConfig.js` |

## Shared dependencies by page

- **Akun:** global `PageHeader`, `Toast`, `PageLayout`, auth form controls,
  `Alert`, and `EmptyState`; `useAlert`, `useAuth`, `useRemoteData`;
  `authValidation`, `fieldA11y`, and `user`.
- **Catatan:** global `Button`, `FilterChips`, `Input`, `SheetDialog`, `PageHeader`,
  `PageLayout`, and `Search`; ChatBot via `PageLayout`; `useAuth`, `useMenus`,
  `useRemoteData`; `channels`, `date`, `formatRupiah`, and `transactionEvents`.
- **Dashboard:** global `Alert`, `Balance`, `DateRangeFilter`, `DropdownSelect`,
  `PageHeader`, `PageLayout`, `Panel`, `EmptyState`, chart UI, `TransaksiList`,
  and ChatBot's `ChatQuickEntry`; `useAuth`, `useCatatanData`, `useUlasanData`;
  `date`, `formatRupiah`, `periodFilter`, `reviews`, and `transactionStats`.
- **Login:** global auth form controls and `Alert`; `useAuth`;
  `authValidation` and `fieldA11y`.
- **Menu:** global `Search`, `PageLayout`, auth form controls, `DropdownSelect`;
  `useMenus`, `useRemoteData`; `formatRupiah`.
- **Panduan:** global `PageHeader`, `PageLayout`, and `Emphasis`; `useAuth`,
  `useChat`; `constants`. Its guide content is local; onboarding steps stay in
  shared `utils/panduan.js`.
- **Riwayat:** global `Button`, `DropdownSelect`, `FormField`,
  `Input`, `SheetDialog`, `PageHeader`, `TextInput`, `Toast`, and `PageLayout`;
  `useAlert`, `useCatatanData`, `useMenus`, `useRemoteData`;
  `channels`, `date`, `formatRupiah`, `periodFilter`, and `transactionStats`.
- **Ulasan:** global `DateRangeFilter`, `DropdownSelect`, `PageHeader`, `Toast`,
  `PageLayout`, auth fields, `DateInput`, `SheetDialog`, `EmptyState`, and `Search`;
  `useAlert`, `useAuth`, `useUlasanData`, `useRemoteData`; `date`,
  `formatRupiah`, `periodFilter`, `reviews`, and `user`.
- **Not Found:** no component, hook, or utility dependencies.

## Global shared modules

- `src/components`: library wrappers and shared auth, common, layout, UI, and
  onboarding components. `PageLayout` mounts the ChatBot module as an app-wide
  feature.
- `src/components/transactions`: `TransaksiList` and `TransaksiItem`, used by
  Dashboard. Riwayat owns its grouped `TransactionHistory` list.
- `src/hooks`: `useAlert`, `useAuth`, `useCatatanData`, `useChat`, `useMenus`,
  `useOnboarding`, `useRemoteData`, and `useUlasanData`.
- `src/utils`: shared validation, formatting, date, channel, filter, guide,
  transaction, and user utilities.
- Shared utility files: `authValidation`, `channels`, `constants`, `date`,
  `fieldA11y`, `formatRupiah`, `handleInputChange`, `panduan`, `periodFilter`,
  `reviews`, `transactionEvents`, `transactionStats`, and `user`.
- `src/Presentation/ChatBot`: ChatBot components, `useChatBot`, `useChatDraft`,
  and `chatDraft.js`. The shared ChatProvider and PageLayout connect this
  feature to the application shell.

Shared data hooks stay in `src/hooks` to prevent pages from importing from one
another: `useCatatanData` serves Dashboard and Riwayat;
`useUlasanData` serves Dashboard and Ulasan; `useMenus` serves Catatan, Menu,
ChatBot, and Riwayat.

## File responsibilities

- `page/` composes the route's UI and passes props to components.
- `components/` contains view components owned by that page/module.
- `hooks/` contains page state/actions or module behavior. Data hooks remain
  separate from page-controller hooks when both responsibilities exist.
- `utils/` contains page/module constants and pure helper functions.
- Global shared code belongs in `src/components`, `src/hooks`, or `src/utils`.
