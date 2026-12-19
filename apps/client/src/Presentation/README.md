# Frontend structure and dependency map

Each route has one page file in its module's `page/` directory. Page-specific
components, hooks, and utilities stay beside that page. Reusable application
components, hooks, and utilities stay in the client root directories.

## Page modules

| Page | Page file | Local components | Local hooks | Local utils / styles |
| --- | --- | --- | --- | --- |
| Akun | `Akun/page/Akun.jsx` | `AccountList`, `StaffFormModal` | `useAkunPage`, `useUserAccounts` | - |
| Catatan | `Catatan/page/Catatan.jsx` | `Basket`, `BasketBar`, `IncomeSection`, `Menu`, `MenuBasket`, `MenuItems`, `ExpenseForm`, `ExpenseFormFooter`, `ExpenseFormHeader`, `ExpenseItemRow` | `useCatatanPage`, `useBasket`, `useExpenseForm` | `catatanConfig.js` |
| Dashboard | `Dashboard/page/Dashboard.jsx` | `RecentTransactions`, `RevenueAreaChart`, `RevenueBarChart`, `RevenueChart`, `ReviewSentiment`, `Terlaris`, `TerlarisItem`, `TerlarisList` | `useDashboard` | `dashboardChart.js` |
| Login | `Authentication/page/Login.jsx` | - | `useLoginForm` | - |
| Menu | `Menus/page/Menu.jsx` | `DeleteMenuDialog`, `MenuAvailabilitySwitch`, `MenuCategoryFilters`, `MenuDialog`, `MenuFormModal`, `MenuNotice`, `MenuStatusFilter`, `MenuTable` | `useMenuPage`, `useMenuManagement` | `styles/MenuPage.css` |
| Not Found | `NotFound/page/NotFound.jsx` | - | - | - |
| ChatBot (app-wide feature) | - | `AssistantText`, `BubbleChat`, `ChatBot`, `ChatConfirmation`, `ChatDraftForm`, `ChatHistoryStatus`, `ChatInput`, `ChatManualLink`, `ChatMessageList`, `ChatPromptButton`, `ChatQuickEntry`, `ChatSuggestions`, `ChatToggleButton`, `ChatWelcome`, `ChatWindow`, `DraftExpenseRow`, `DraftIncomeRow` | `useChatBot`, `useChatDraft` | `chatDraft.js` |
| Panduan | `Panduan/page/Panduan.jsx` | `GuideExamples`, `GuideSection` | `usePanduanPage` | `guideContent.js`, `panduanPageConfig.js` |
| Riwayat | `Riwayat/page/Riwayat.jsx` | `DeleteTransactionDialog`, `EditTransactionModal`, `Transaksi` | `useRiwayatPage`, `useRiwayat` | - |
| Ulasan | `Ulasan/page/Ulasan.jsx` | `AddReviewModal`, `DeleteReviewDialog`, `RatingSummary`, `ReviewCard`, `ReviewList`, `ReviewStats`, `StarRating` | `useUlasanPage`, `useUlasan` | `ulasanConfig.js` |

## Shared dependencies by page

- **Akun:** global `PageHeader`, `Toast`, `PageLayout`, auth form controls,
  `Alert`, and `EmptyState`; `useAlert`, `useAuth`, `useRemoteData`;
  `authValidation`, `fieldA11y`, and `user`.
- **Catatan:** global `PageHeader`, `PillBar`, `Toast`, `PageLayout`; ChatBot's
  `ChatPromptButton`; `useAlert`, `useMenus`, `useRemoteData`; `channels`,
  `constants`, `date`, `formatRupiah`, and `handleInputChange`.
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
- **Riwayat:** global `Balance`, `DateRangeFilter`, `DropdownSelect`,
  `PageHeader`, `Toast`, `PageLayout`, auth controls, common filters, `Panel`,
  `Search`, and `TransaksiList`; `useAlert`, `useCatatanData`, `useMenus`,
  `useRemoteData`; `channels`, `date`, `formatRupiah`, `periodFilter`, and
  `transactionStats`.
- **Ulasan:** global `DateRangeFilter`, `DropdownSelect`, `PageHeader`, `Toast`,
  `PageLayout`, auth fields, `DateInput`, `Modal`, `EmptyState`, and `Search`;
  `useAlert`, `useAuth`, `useUlasanData`, `useRemoteData`; `date`,
  `formatRupiah`, `periodFilter`, `reviews`, and `user`.
- **Not Found:** no component, hook, or utility dependencies.

## Global shared modules

- `src/components`: library wrappers and shared auth, common, layout, UI, and
  onboarding components. `PageLayout` mounts the ChatBot module as an app-wide
  feature.
- `src/components/transactions`: `TransaksiList` and `TransaksiItem`, shared by
  Dashboard and Riwayat.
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
