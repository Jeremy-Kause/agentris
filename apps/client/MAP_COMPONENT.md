# MAP_COMPONENT - Client

> Audit statis komponen React Client per 20 Desember 2026. Inventaris mencakup semua file `.jsx` di `src`; pemakaian dicatat dari import langsung di source.

## Ringkasan

- 122 file JSX: 110 modul komponen, 8 page, 2 context, dan 2 entry aplikasi.
- Peta pemakaian di bawah menunjukkan importer langsung. Komponen turunan yang dirender oleh importer tersebut mengikuti alur komposisi di source.
- Semua modul punya importer langsung di `src`. `DateRangeFilter.jsx`, `ui/item.jsx`, dan `ui/separator.jsx` sudah dihapus karena tidak dipakai.

## Alur Aplikasi

```text
index.html -> src/main.jsx -> AuthProvider -> src/App.jsx
                                     +- GuestRoute -> Login
                                     +- ProtectedRoute -> route pages
                                                           +- PageLayout -> Navigation + ChatBot + Onboarding
                                                           +- fitur per halaman
```

| Route | Page / tujuan |
|---|---|
| `/login` | `Presentation/Authentication/page/Login.jsx` (GuestRoute) |
| `/` | `Presentation/Dashboard/page/Dashboard.jsx` |
| `/catat` | `Presentation/catatan/page/Catatan.jsx` |
| `/riwayat` | `Presentation/Riwayat/page/Riwayat.jsx` |
| `/ulasan` | `Presentation/Ulasan/page/Ulasan.jsx` |
| `/akun` | `Presentation/Akun/page/Akun.jsx` |
| `/menu` | `Presentation/Menus/page/Menu.jsx` (OwnerRoute) |
| `/panduan` | Redirect ke `/akun?tab=panduan` |
| `*` | `Presentation/NotFound/page/NotFound.jsx` |

## Inventaris File dan Pemakaian Langsung

Setiap baris mewakili satu modul JSX. Nama helper yang berada di dalam file (bukan file tersendiri) tercatat pada bagian komponen komposisi di bawah.

### Entry aplikasi

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `App` | [`src/App.jsx`](src/App.jsx) | [`src/main.jsx`](src/main.jsx) |

### Komponen bersama / auth

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `AccountActions` | [`src/components/auth/AccountActions.jsx`](src/components/auth/AccountActions.jsx) | [`src/components/layout/Navigation.jsx`](src/components/layout/Navigation.jsx) |
| `AuthLayout` | [`src/components/auth/AuthLayout.jsx`](src/components/auth/AuthLayout.jsx) | [`src/components/auth/LoginSessionLoader.jsx`](src/components/auth/LoginSessionLoader.jsx), [`src/Presentation/Authentication/page/Login.jsx`](src/Presentation/Authentication/page/Login.jsx) |
| `FormField` | [`src/components/auth/FormField.jsx`](src/components/auth/FormField.jsx) | [`src/Presentation/Akun/components/ChangePasswordDialog.jsx`](src/Presentation/Akun/components/ChangePasswordDialog.jsx), [`src/Presentation/Akun/components/StaffFormModal.jsx`](src/Presentation/Akun/components/StaffFormModal.jsx), [`src/Presentation/Authentication/page/Login.jsx`](src/Presentation/Authentication/page/Login.jsx), [`src/Presentation/Menus/components/MenuFormModal.jsx`](src/Presentation/Menus/components/MenuFormModal.jsx) |
| `GuestRoute` | [`src/components/auth/GuestRoute.jsx`](src/components/auth/GuestRoute.jsx) | [`src/App.jsx`](src/App.jsx) |
| `LoginSessionLoader` | [`src/components/auth/LoginSessionLoader.jsx`](src/components/auth/LoginSessionLoader.jsx) | [`src/components/auth/GuestRoute.jsx`](src/components/auth/GuestRoute.jsx) |
| `OwnerRoute` | [`src/components/auth/OwnerRoute.jsx`](src/components/auth/OwnerRoute.jsx) | [`src/App.jsx`](src/App.jsx) |
| `PasswordInput` | [`src/components/auth/PasswordInput.jsx`](src/components/auth/PasswordInput.jsx) | [`src/Presentation/Akun/components/ChangePasswordDialog.jsx`](src/Presentation/Akun/components/ChangePasswordDialog.jsx), [`src/Presentation/Akun/components/StaffFormModal.jsx`](src/Presentation/Akun/components/StaffFormModal.jsx), [`src/Presentation/Authentication/page/Login.jsx`](src/Presentation/Authentication/page/Login.jsx) |
| `ProtectedRoute` | [`src/components/auth/ProtectedRoute.jsx`](src/components/auth/ProtectedRoute.jsx) | [`src/App.jsx`](src/App.jsx) |
| `SessionLoader` | [`src/components/auth/SessionLoader.jsx`](src/components/auth/SessionLoader.jsx) | [`src/components/auth/ProtectedRoute.jsx`](src/components/auth/ProtectedRoute.jsx) |
| `TextInput` | [`src/components/auth/TextInput.jsx`](src/components/auth/TextInput.jsx) | [`src/components/auth/PasswordInput.jsx`](src/components/auth/PasswordInput.jsx), [`src/Presentation/Akun/components/StaffFormModal.jsx`](src/Presentation/Akun/components/StaffFormModal.jsx), [`src/Presentation/Authentication/page/Login.jsx`](src/Presentation/Authentication/page/Login.jsx), [`src/Presentation/Menus/components/MenuFormModal.jsx`](src/Presentation/Menus/components/MenuFormModal.jsx) |

### Komponen bersama / common

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `Alert` | [`src/components/common/Alert.jsx`](src/components/common/Alert.jsx) | [`src/components/common/Toast.jsx`](src/components/common/Toast.jsx), [`src/Presentation/Akun/components/ChangePasswordDialog.jsx`](src/Presentation/Akun/components/ChangePasswordDialog.jsx), [`src/Presentation/Akun/components/StaffFormModal.jsx`](src/Presentation/Akun/components/StaffFormModal.jsx) |
| `ChannelSegments` | [`src/components/common/ChannelSegments.jsx`](src/components/common/ChannelSegments.jsx) | [`src/Presentation/catatan/components/pemasukan/Basket.jsx`](src/Presentation/catatan/components/pemasukan/Basket.jsx), [`src/Presentation/catatan/components/pengeluaran/ExpenseFormHeader.jsx`](src/Presentation/catatan/components/pengeluaran/ExpenseFormHeader.jsx), [`src/Presentation/Riwayat/components/EditTransactionModal.jsx`](src/Presentation/Riwayat/components/EditTransactionModal.jsx) |
| `DateInput` | [`src/components/common/DateInput.jsx`](src/components/common/DateInput.jsx) | [`src/Presentation/ChatBot/components/ChatDraftForm.jsx`](src/Presentation/ChatBot/components/ChatDraftForm.jsx) |
| `DateSelect` | [`src/components/common/DateSelect.jsx`](src/components/common/DateSelect.jsx) | [`src/Presentation/catatan/components/pemasukan/Basket.jsx`](src/Presentation/catatan/components/pemasukan/Basket.jsx), [`src/Presentation/catatan/components/pengeluaran/ExpenseFormHeader.jsx`](src/Presentation/catatan/components/pengeluaran/ExpenseFormHeader.jsx), [`src/Presentation/catatan/page/Catatan.jsx`](src/Presentation/catatan/page/Catatan.jsx), [`src/Presentation/Riwayat/components/EditTransactionModal.jsx`](src/Presentation/Riwayat/components/EditTransactionModal.jsx) |
| `DateRangePicker` | [`src/components/common/DateRangePicker.jsx`](src/components/common/DateRangePicker.jsx) | [`src/Presentation/Riwayat/components/RiwayatFilterSheet.jsx`](src/Presentation/Riwayat/components/RiwayatFilterSheet.jsx), [`src/Presentation/Riwayat/page/Riwayat.jsx`](src/Presentation/Riwayat/page/Riwayat.jsx), [`src/Presentation/Ulasan/page/Ulasan.jsx`](src/Presentation/Ulasan/page/Ulasan.jsx) |
| `DropdownSelect` | [`src/components/common/DropdownSelect.jsx`](src/components/common/DropdownSelect.jsx) | [`src/Presentation/ChatBot/components/ChatDraftForm.jsx`](src/Presentation/ChatBot/components/ChatDraftForm.jsx), [`src/Presentation/ChatBot/components/DraftIncomeRow.jsx`](src/Presentation/ChatBot/components/DraftIncomeRow.jsx), [`src/Presentation/Menus/components/MenuFormModal.jsx`](src/Presentation/Menus/components/MenuFormModal.jsx), [`src/Presentation/Riwayat/components/EditTransactionModal.jsx`](src/Presentation/Riwayat/components/EditTransactionModal.jsx), [`src/Presentation/Ulasan/page/Ulasan.jsx`](src/Presentation/Ulasan/page/Ulasan.jsx) |
| `EmptyState` | [`src/components/common/EmptyState.jsx`](src/components/common/EmptyState.jsx) | [`src/Presentation/Akun/components/AccountList.jsx`](src/Presentation/Akun/components/AccountList.jsx), [`src/Presentation/catatan/components/pemasukan/IncomeSection.jsx`](src/Presentation/catatan/components/pemasukan/IncomeSection.jsx) |
| `FilterChips` | [`src/components/common/FilterChips.jsx`](src/components/common/FilterChips.jsx) | [`src/Presentation/catatan/components/pemasukan/IncomeSection.jsx`](src/Presentation/catatan/components/pemasukan/IncomeSection.jsx) |
| `SentimentBar` | [`src/components/common/SentimentBar.jsx`](src/components/common/SentimentBar.jsx) | [`src/Presentation/Dashboard/components/ReviewSentiment.jsx`](src/Presentation/Dashboard/components/ReviewSentiment.jsx), [`src/Presentation/Ulasan/components/ReviewStats.jsx`](src/Presentation/Ulasan/components/ReviewStats.jsx) |
| `PageHeader` | [`src/components/common/PageHeader.jsx`](src/components/common/PageHeader.jsx) | [`src/Presentation/catatan/page/Catatan.jsx`](src/Presentation/catatan/page/Catatan.jsx) |
| `PillBar` | [`src/components/common/PillBar.jsx`](src/components/common/PillBar.jsx) | [`src/components/layout/Navigation.jsx`](src/components/layout/Navigation.jsx), [`src/Presentation/Akun/page/Akun.jsx`](src/Presentation/Akun/page/Akun.jsx) |
| `Search` | [`src/components/common/Search.jsx`](src/components/common/Search.jsx) | [`src/Presentation/catatan/components/pemasukan/IncomeSection.jsx`](src/Presentation/catatan/components/pemasukan/IncomeSection.jsx), [`src/Presentation/Menus/page/Menu.jsx`](src/Presentation/Menus/page/Menu.jsx) |
| `SheetDialog` | [`src/components/common/SheetDialog.jsx`](src/components/common/SheetDialog.jsx) | [`src/components/panduan/Onboarding.jsx`](src/components/panduan/Onboarding.jsx), [`src/Presentation/Akun/components/ChangePasswordDialog.jsx`](src/Presentation/Akun/components/ChangePasswordDialog.jsx), [`src/Presentation/Akun/components/StaffFormModal.jsx`](src/Presentation/Akun/components/StaffFormModal.jsx), [`src/Presentation/catatan/components/pemasukan/IncomeSection.jsx`](src/Presentation/catatan/components/pemasukan/IncomeSection.jsx), [`src/Presentation/Menus/components/DeleteMenuDialog.jsx`](src/Presentation/Menus/components/DeleteMenuDialog.jsx), [`src/Presentation/Menus/components/MenuFormModal.jsx`](src/Presentation/Menus/components/MenuFormModal.jsx), [`src/Presentation/Riwayat/components/EditTransactionModal.jsx`](src/Presentation/Riwayat/components/EditTransactionModal.jsx), [`src/Presentation/Riwayat/components/RiwayatFilterSheet.jsx`](src/Presentation/Riwayat/components/RiwayatFilterSheet.jsx), [`src/Presentation/Riwayat/components/TransactionDetailSheet.jsx`](src/Presentation/Riwayat/components/TransactionDetailSheet.jsx), [`src/Presentation/Ulasan/components/AddReviewModal.jsx`](src/Presentation/Ulasan/components/AddReviewModal.jsx) |
| `Toast` | [`src/components/common/Toast.jsx`](src/components/common/Toast.jsx) | [`src/Presentation/Akun/page/Akun.jsx`](src/Presentation/Akun/page/Akun.jsx), [`src/Presentation/ChatBot/components/ChatBot.jsx`](src/Presentation/ChatBot/components/ChatBot.jsx), [`src/Presentation/Riwayat/page/Riwayat.jsx`](src/Presentation/Riwayat/page/Riwayat.jsx) |

### Komponen bersama / layout

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `Navigation` | [`src/components/layout/Navigation.jsx`](src/components/layout/Navigation.jsx) | [`src/components/layout/PageLayout.jsx`](src/components/layout/PageLayout.jsx) |
| `PageLayout` | [`src/components/layout/PageLayout.jsx`](src/components/layout/PageLayout.jsx) | [`src/Presentation/Akun/page/Akun.jsx`](src/Presentation/Akun/page/Akun.jsx), [`src/Presentation/catatan/page/Catatan.jsx`](src/Presentation/catatan/page/Catatan.jsx), [`src/Presentation/Dashboard/page/Dashboard.jsx`](src/Presentation/Dashboard/page/Dashboard.jsx), [`src/Presentation/Menus/page/Menu.jsx`](src/Presentation/Menus/page/Menu.jsx), [`src/Presentation/Riwayat/page/Riwayat.jsx`](src/Presentation/Riwayat/page/Riwayat.jsx), [`src/Presentation/Ulasan/page/Ulasan.jsx`](src/Presentation/Ulasan/page/Ulasan.jsx) |

### Komponen bersama / panduan

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `Emphasis` | [`src/components/panduan/Emphasis.jsx`](src/components/panduan/Emphasis.jsx) | [`src/components/panduan/Onboarding.jsx`](src/components/panduan/Onboarding.jsx), [`src/Presentation/Panduan/components/GuideSection.jsx`](src/Presentation/Panduan/components/GuideSection.jsx), [`src/Presentation/Panduan/components/PanduanContent.jsx`](src/Presentation/Panduan/components/PanduanContent.jsx) |
| `Onboarding` | [`src/components/panduan/Onboarding.jsx`](src/components/panduan/Onboarding.jsx) | [`src/components/layout/PageLayout.jsx`](src/components/layout/PageLayout.jsx) |

### Komponen bersama / ui

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `bubble` | [`src/components/ui/bubble.jsx`](src/components/ui/bubble.jsx) | [`src/Presentation/ChatBot/components/BubbleChat.jsx`](src/Presentation/ChatBot/components/BubbleChat.jsx) |
| `button` | [`src/components/ui/button.jsx`](src/components/ui/button.jsx) | [`src/components/common/DateRangePicker.jsx`](src/components/common/DateRangePicker.jsx), [`src/components/ui/calendar.jsx`](src/components/ui/calendar.jsx), [`src/components/ui/input-group.jsx`](src/components/ui/input-group.jsx), [`src/components/ui/message-scroller.jsx`](src/components/ui/message-scroller.jsx), [`src/Presentation/catatan/components/pemasukan/Basket.jsx`](src/Presentation/catatan/components/pemasukan/Basket.jsx), [`src/Presentation/catatan/components/pengeluaran/ExpenseFormFooter.jsx`](src/Presentation/catatan/components/pengeluaran/ExpenseFormFooter.jsx), [`src/Presentation/catatan/components/pengeluaran/ExpenseSummaryPanel.jsx`](src/Presentation/catatan/components/pengeluaran/ExpenseSummaryPanel.jsx), [`src/Presentation/ChatBot/components/ChatDateFilter.jsx`](src/Presentation/ChatBot/components/ChatDateFilter.jsx), [`src/Presentation/ChatBot/components/ChatToggleButton.jsx`](src/Presentation/ChatBot/components/ChatToggleButton.jsx), [`src/Presentation/Dashboard/components/DashboardPeriodBar.jsx`](src/Presentation/Dashboard/components/DashboardPeriodBar.jsx), [`src/Presentation/Dashboard/components/DashboardSummary.jsx`](src/Presentation/Dashboard/components/DashboardSummary.jsx), [`src/Presentation/Dashboard/page/Dashboard.jsx`](src/Presentation/Dashboard/page/Dashboard.jsx), [`src/Presentation/Akun/components/AccountList.jsx`](src/Presentation/Akun/components/AccountList.jsx), [`src/Presentation/Akun/components/ChangePasswordDialog.jsx`](src/Presentation/Akun/components/ChangePasswordDialog.jsx), [`src/Presentation/Akun/components/ProfilTab.jsx`](src/Presentation/Akun/components/ProfilTab.jsx), [`src/Presentation/Akun/components/StaffFormModal.jsx`](src/Presentation/Akun/components/StaffFormModal.jsx), [`src/Presentation/Akun/components/StafTab.jsx`](src/Presentation/Akun/components/StafTab.jsx), [`src/Presentation/Panduan/components/GuideExamples.jsx`](src/Presentation/Panduan/components/GuideExamples.jsx) |
| `calendar` | [`src/components/ui/calendar.jsx`](src/components/ui/calendar.jsx) | [`src/components/common/DateRangePicker.jsx`](src/components/common/DateRangePicker.jsx), [`src/Presentation/ChatBot/components/ChatDateFilter.jsx`](src/Presentation/ChatBot/components/ChatDateFilter.jsx), [`src/Presentation/Dashboard/components/DashboardPeriodBar.jsx`](src/Presentation/Dashboard/components/DashboardPeriodBar.jsx) |
| `card` | [`src/components/ui/card.jsx`](src/components/ui/card.jsx) | [`src/Presentation/ChatBot/components/ChatWindow.jsx`](src/Presentation/ChatBot/components/ChatWindow.jsx) |
| `chart` | [`src/components/ui/chart.jsx`](src/components/ui/chart.jsx) | [`src/Presentation/Dashboard/components/RevenueBarChart.jsx`](src/Presentation/Dashboard/components/RevenueBarChart.jsx), [`src/Presentation/Dashboard/components/RevenueLineChart.jsx`](src/Presentation/Dashboard/components/RevenueLineChart.jsx) |
| `collapsible` | [`src/components/ui/collapsible.jsx`](src/components/ui/collapsible.jsx) | [`src/components/ui/trace.jsx`](src/components/ui/trace.jsx) |
| `input-group` | [`src/components/ui/input-group.jsx`](src/components/ui/input-group.jsx) | [`src/Presentation/ChatBot/components/ChatInput.jsx`](src/Presentation/ChatBot/components/ChatInput.jsx) |
| `input` | [`src/components/ui/input.jsx`](src/components/ui/input.jsx) | [`src/components/ui/input-group.jsx`](src/components/ui/input-group.jsx), [`src/Presentation/catatan/components/pengeluaran/ExpenseItemRow.jsx`](src/Presentation/catatan/components/pengeluaran/ExpenseItemRow.jsx), [`src/Presentation/Riwayat/components/EditTransactionModal.jsx`](src/Presentation/Riwayat/components/EditTransactionModal.jsx), [`src/Presentation/Riwayat/components/TransactionHistory.jsx`](src/Presentation/Riwayat/components/TransactionHistory.jsx), [`src/Presentation/Ulasan/components/AddReviewModal.jsx`](src/Presentation/Ulasan/components/AddReviewModal.jsx), [`src/Presentation/Ulasan/components/ReviewList.jsx`](src/Presentation/Ulasan/components/ReviewList.jsx) |
| `message-scroller` | [`src/components/ui/message-scroller.jsx`](src/components/ui/message-scroller.jsx) | [`src/Presentation/ChatBot/components/ChatMessageList.jsx`](src/Presentation/ChatBot/components/ChatMessageList.jsx) |
| `message` | [`src/components/ui/message.jsx`](src/components/ui/message.jsx) | [`src/Presentation/ChatBot/components/BubbleChat.jsx`](src/Presentation/ChatBot/components/BubbleChat.jsx) |
| `popover` | [`src/components/ui/popover.jsx`](src/components/ui/popover.jsx) | [`src/components/common/DateRangePicker.jsx`](src/components/common/DateRangePicker.jsx), [`src/Presentation/ChatBot/components/ChatDateFilter.jsx`](src/Presentation/ChatBot/components/ChatDateFilter.jsx), [`src/Presentation/Dashboard/components/DashboardPeriodBar.jsx`](src/Presentation/Dashboard/components/DashboardPeriodBar.jsx) |
| `select` | [`src/components/ui/select.jsx`](src/components/ui/select.jsx) | [`src/components/common/DropdownSelect.jsx`](src/components/common/DropdownSelect.jsx) |
| `textarea` | [`src/components/ui/textarea.jsx`](src/components/ui/textarea.jsx) | [`src/components/ui/input-group.jsx`](src/components/ui/input-group.jsx), [`src/Presentation/Riwayat/components/EditTransactionModal.jsx`](src/Presentation/Riwayat/components/EditTransactionModal.jsx), [`src/Presentation/Ulasan/components/AddReviewModal.jsx`](src/Presentation/Ulasan/components/AddReviewModal.jsx) |
| `trace` | [`src/components/ui/trace.jsx`](src/components/ui/trace.jsx) | [`src/Presentation/ChatBot/components/BubbleChat.jsx`](src/Presentation/ChatBot/components/BubbleChat.jsx) |

### Context

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `AuthProvider` | [`src/context/AuthProvider.jsx`](src/context/AuthProvider.jsx) | [`src/main.jsx`](src/main.jsx) |
| `ChatProvider` | [`src/context/ChatProvider.jsx`](src/context/ChatProvider.jsx) | [`src/components/auth/ProtectedRoute.jsx`](src/components/auth/ProtectedRoute.jsx) |

### Entry aplikasi

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `main` | [`src/main.jsx`](src/main.jsx) | Entrypoint dari `index.html` |

### Presentation / Akun / components

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `AccountList` | [`src/Presentation/Akun/components/AccountList.jsx`](src/Presentation/Akun/components/AccountList.jsx) | [`src/Presentation/Akun/components/StafTab.jsx`](src/Presentation/Akun/components/StafTab.jsx) |
| `ChangePasswordDialog` | [`src/Presentation/Akun/components/ChangePasswordDialog.jsx`](src/Presentation/Akun/components/ChangePasswordDialog.jsx) | [`src/Presentation/Akun/page/Akun.jsx`](src/Presentation/Akun/page/Akun.jsx) |
| `ProfilTab` | [`src/Presentation/Akun/components/ProfilTab.jsx`](src/Presentation/Akun/components/ProfilTab.jsx) | [`src/Presentation/Akun/page/Akun.jsx`](src/Presentation/Akun/page/Akun.jsx) |
| `StaffFormModal` | [`src/Presentation/Akun/components/StaffFormModal.jsx`](src/Presentation/Akun/components/StaffFormModal.jsx) | [`src/Presentation/Akun/page/Akun.jsx`](src/Presentation/Akun/page/Akun.jsx) |
| `StafTab` | [`src/Presentation/Akun/components/StafTab.jsx`](src/Presentation/Akun/components/StafTab.jsx) | [`src/Presentation/Akun/page/Akun.jsx`](src/Presentation/Akun/page/Akun.jsx) |

### Presentation / Akun / page

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `Akun` | [`src/Presentation/Akun/page/Akun.jsx`](src/Presentation/Akun/page/Akun.jsx) | [`src/App.jsx`](src/App.jsx) |

### Presentation / Authentication / components

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `LoginFeedback` | [`src/Presentation/Authentication/components/LoginFeedback.jsx`](src/Presentation/Authentication/components/LoginFeedback.jsx) | [`src/Presentation/Authentication/page/Login.jsx`](src/Presentation/Authentication/page/Login.jsx) |

### Presentation / Authentication / page

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `Login` | [`src/Presentation/Authentication/page/Login.jsx`](src/Presentation/Authentication/page/Login.jsx) | [`src/App.jsx`](src/App.jsx) |

### Presentation / catatan / components

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `CatatanModeTabs` | [`src/Presentation/catatan/components/CatatanModeTabs.jsx`](src/Presentation/catatan/components/CatatanModeTabs.jsx) | [`src/Presentation/catatan/page/Catatan.jsx`](src/Presentation/catatan/page/Catatan.jsx) |
| `CatatanNotice` | [`src/Presentation/catatan/components/CatatanNotice.jsx`](src/Presentation/catatan/components/CatatanNotice.jsx) | [`src/Presentation/catatan/page/Catatan.jsx`](src/Presentation/catatan/page/Catatan.jsx) |
| `Basket` | [`src/Presentation/catatan/components/pemasukan/Basket.jsx`](src/Presentation/catatan/components/pemasukan/Basket.jsx) | [`src/Presentation/catatan/components/pemasukan/IncomeSection.jsx`](src/Presentation/catatan/components/pemasukan/IncomeSection.jsx) |
| `BasketBar` | [`src/Presentation/catatan/components/pemasukan/BasketBar.jsx`](src/Presentation/catatan/components/pemasukan/BasketBar.jsx) | [`src/Presentation/catatan/components/pemasukan/IncomeSection.jsx`](src/Presentation/catatan/components/pemasukan/IncomeSection.jsx) |
| `IncomeSection` | [`src/Presentation/catatan/components/pemasukan/IncomeSection.jsx`](src/Presentation/catatan/components/pemasukan/IncomeSection.jsx) | [`src/Presentation/catatan/page/Catatan.jsx`](src/Presentation/catatan/page/Catatan.jsx) |
| `Menu` | [`src/Presentation/catatan/components/pemasukan/Menu.jsx`](src/Presentation/catatan/components/pemasukan/Menu.jsx) | [`src/Presentation/catatan/components/pemasukan/MenuItems.jsx`](src/Presentation/catatan/components/pemasukan/MenuItems.jsx) |
| `MenuBasket` | [`src/Presentation/catatan/components/pemasukan/MenuBasket.jsx`](src/Presentation/catatan/components/pemasukan/MenuBasket.jsx) | [`src/Presentation/catatan/components/pemasukan/Basket.jsx`](src/Presentation/catatan/components/pemasukan/Basket.jsx) |
| `MenuItems` | [`src/Presentation/catatan/components/pemasukan/MenuItems.jsx`](src/Presentation/catatan/components/pemasukan/MenuItems.jsx) | [`src/Presentation/catatan/components/pemasukan/IncomeSection.jsx`](src/Presentation/catatan/components/pemasukan/IncomeSection.jsx) |
| `ExpenseForm` | [`src/Presentation/catatan/components/pengeluaran/ExpenseForm.jsx`](src/Presentation/catatan/components/pengeluaran/ExpenseForm.jsx) | [`src/Presentation/catatan/page/Catatan.jsx`](src/Presentation/catatan/page/Catatan.jsx) |
| `ExpenseFormFooter` | [`src/Presentation/catatan/components/pengeluaran/ExpenseFormFooter.jsx`](src/Presentation/catatan/components/pengeluaran/ExpenseFormFooter.jsx) | [`src/Presentation/catatan/components/pengeluaran/ExpenseForm.jsx`](src/Presentation/catatan/components/pengeluaran/ExpenseForm.jsx) |
| `ExpenseFormHeader` | [`src/Presentation/catatan/components/pengeluaran/ExpenseFormHeader.jsx`](src/Presentation/catatan/components/pengeluaran/ExpenseFormHeader.jsx) | [`src/Presentation/catatan/components/pengeluaran/ExpenseForm.jsx`](src/Presentation/catatan/components/pengeluaran/ExpenseForm.jsx) |
| `ExpenseItemRow` | [`src/Presentation/catatan/components/pengeluaran/ExpenseItemRow.jsx`](src/Presentation/catatan/components/pengeluaran/ExpenseItemRow.jsx) | [`src/Presentation/catatan/components/pengeluaran/ExpenseForm.jsx`](src/Presentation/catatan/components/pengeluaran/ExpenseForm.jsx) |
| `ExpenseSummaryPanel` | [`src/Presentation/catatan/components/pengeluaran/ExpenseSummaryPanel.jsx`](src/Presentation/catatan/components/pengeluaran/ExpenseSummaryPanel.jsx) | [`src/Presentation/catatan/components/pengeluaran/ExpenseForm.jsx`](src/Presentation/catatan/components/pengeluaran/ExpenseForm.jsx) |
| `QuickItemChips` | [`src/Presentation/catatan/components/pengeluaran/QuickItemChips.jsx`](src/Presentation/catatan/components/pengeluaran/QuickItemChips.jsx) | [`src/Presentation/catatan/components/pengeluaran/ExpenseFormHeader.jsx`](src/Presentation/catatan/components/pengeluaran/ExpenseFormHeader.jsx) |

### Presentation / catatan / page

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `Catatan` | [`src/Presentation/catatan/page/Catatan.jsx`](src/Presentation/catatan/page/Catatan.jsx) | [`src/App.jsx`](src/App.jsx) |

### Presentation / ChatBot / components

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `AssistantText` | [`src/Presentation/ChatBot/components/AssistantText.jsx`](src/Presentation/ChatBot/components/AssistantText.jsx) | [`src/Presentation/ChatBot/components/BubbleChat.jsx`](src/Presentation/ChatBot/components/BubbleChat.jsx) |
| `BubbleChat` | [`src/Presentation/ChatBot/components/BubbleChat.jsx`](src/Presentation/ChatBot/components/BubbleChat.jsx) | [`src/Presentation/ChatBot/components/ChatMessageList.jsx`](src/Presentation/ChatBot/components/ChatMessageList.jsx) |
| `ChatBot` | [`src/Presentation/ChatBot/components/ChatBot.jsx`](src/Presentation/ChatBot/components/ChatBot.jsx) | [`src/components/layout/PageLayout.jsx`](src/components/layout/PageLayout.jsx) |
| `ChatConfirmation` | [`src/Presentation/ChatBot/components/ChatConfirmation.jsx`](src/Presentation/ChatBot/components/ChatConfirmation.jsx) | [`src/Presentation/ChatBot/components/ChatMessageList.jsx`](src/Presentation/ChatBot/components/ChatMessageList.jsx) |
| `ChatDateFilter` | [`src/Presentation/ChatBot/components/ChatDateFilter.jsx`](src/Presentation/ChatBot/components/ChatDateFilter.jsx) | [`src/Presentation/ChatBot/components/ChatBot.jsx`](src/Presentation/ChatBot/components/ChatBot.jsx) |
| `ChatDraftForm` | [`src/Presentation/ChatBot/components/ChatDraftForm.jsx`](src/Presentation/ChatBot/components/ChatDraftForm.jsx) | [`src/Presentation/ChatBot/components/ChatConfirmation.jsx`](src/Presentation/ChatBot/components/ChatConfirmation.jsx) |
| `ChatHistoryStatus` | [`src/Presentation/ChatBot/components/ChatHistoryStatus.jsx`](src/Presentation/ChatBot/components/ChatHistoryStatus.jsx) | [`src/Presentation/ChatBot/components/ChatMessageList.jsx`](src/Presentation/ChatBot/components/ChatMessageList.jsx) |
| `ChatInput` | [`src/Presentation/ChatBot/components/ChatInput.jsx`](src/Presentation/ChatBot/components/ChatInput.jsx) | [`src/Presentation/ChatBot/components/ChatBot.jsx`](src/Presentation/ChatBot/components/ChatBot.jsx) |
| `ChatManualLink` | [`src/Presentation/ChatBot/components/ChatManualLink.jsx`](src/Presentation/ChatBot/components/ChatManualLink.jsx) | [`src/Presentation/ChatBot/components/ChatMessageList.jsx`](src/Presentation/ChatBot/components/ChatMessageList.jsx) |
| `ChatMessageList` | [`src/Presentation/ChatBot/components/ChatMessageList.jsx`](src/Presentation/ChatBot/components/ChatMessageList.jsx) | [`src/Presentation/ChatBot/components/ChatBot.jsx`](src/Presentation/ChatBot/components/ChatBot.jsx) |
| `ChatSuggestions` | [`src/Presentation/ChatBot/components/ChatSuggestions.jsx`](src/Presentation/ChatBot/components/ChatSuggestions.jsx) | [`src/Presentation/ChatBot/components/ChatBot.jsx`](src/Presentation/ChatBot/components/ChatBot.jsx), [`src/Presentation/ChatBot/components/ChatWelcome.jsx`](src/Presentation/ChatBot/components/ChatWelcome.jsx) |
| `ChatThinkingIndicator` | [`src/Presentation/ChatBot/components/ChatThinkingIndicator.jsx`](src/Presentation/ChatBot/components/ChatThinkingIndicator.jsx) | [`src/Presentation/ChatBot/components/ChatMessageList.jsx`](src/Presentation/ChatBot/components/ChatMessageList.jsx) |
| `ChatToggleButton` | [`src/Presentation/ChatBot/components/ChatToggleButton.jsx`](src/Presentation/ChatBot/components/ChatToggleButton.jsx) | [`src/Presentation/ChatBot/components/ChatBot.jsx`](src/Presentation/ChatBot/components/ChatBot.jsx) |
| `ChatWelcome` | [`src/Presentation/ChatBot/components/ChatWelcome.jsx`](src/Presentation/ChatBot/components/ChatWelcome.jsx) | [`src/Presentation/ChatBot/components/ChatBot.jsx`](src/Presentation/ChatBot/components/ChatBot.jsx) |
| `ChatWindow` | [`src/Presentation/ChatBot/components/ChatWindow.jsx`](src/Presentation/ChatBot/components/ChatWindow.jsx) | [`src/Presentation/ChatBot/components/ChatBot.jsx`](src/Presentation/ChatBot/components/ChatBot.jsx) |
| `DraftExpenseRow` | [`src/Presentation/ChatBot/components/DraftExpenseRow.jsx`](src/Presentation/ChatBot/components/DraftExpenseRow.jsx) | [`src/Presentation/ChatBot/components/ChatDraftForm.jsx`](src/Presentation/ChatBot/components/ChatDraftForm.jsx) |
| `DraftIncomeRow` | [`src/Presentation/ChatBot/components/DraftIncomeRow.jsx`](src/Presentation/ChatBot/components/DraftIncomeRow.jsx) | [`src/Presentation/ChatBot/components/ChatDraftForm.jsx`](src/Presentation/ChatBot/components/ChatDraftForm.jsx) |

### Presentation / Dashboard / components

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `DashboardPeriodBar` | [`src/Presentation/Dashboard/components/DashboardPeriodBar.jsx`](src/Presentation/Dashboard/components/DashboardPeriodBar.jsx) | [`src/Presentation/Dashboard/page/Dashboard.jsx`](src/Presentation/Dashboard/page/Dashboard.jsx) |
| `DashboardSummary` | [`src/Presentation/Dashboard/components/DashboardSummary.jsx`](src/Presentation/Dashboard/components/DashboardSummary.jsx) | [`src/Presentation/Dashboard/page/Dashboard.jsx`](src/Presentation/Dashboard/page/Dashboard.jsx) |
| `RecentTransactions` | [`src/Presentation/Dashboard/components/RecentTransactions.jsx`](src/Presentation/Dashboard/components/RecentTransactions.jsx) | [`src/Presentation/Dashboard/page/Dashboard.jsx`](src/Presentation/Dashboard/page/Dashboard.jsx) |
| `RevenueBarChart` | [`src/Presentation/Dashboard/components/RevenueBarChart.jsx`](src/Presentation/Dashboard/components/RevenueBarChart.jsx) | [`src/Presentation/Dashboard/components/RevenueChart.jsx`](src/Presentation/Dashboard/components/RevenueChart.jsx) |
| `RevenueChart` | [`src/Presentation/Dashboard/components/RevenueChart.jsx`](src/Presentation/Dashboard/components/RevenueChart.jsx) | [`src/Presentation/Dashboard/page/Dashboard.jsx`](src/Presentation/Dashboard/page/Dashboard.jsx) |
| `RevenueLineChart` | [`src/Presentation/Dashboard/components/RevenueLineChart.jsx`](src/Presentation/Dashboard/components/RevenueLineChart.jsx) | [`src/Presentation/Dashboard/components/RevenueChart.jsx`](src/Presentation/Dashboard/components/RevenueChart.jsx) |
| `ReviewSentiment` | [`src/Presentation/Dashboard/components/ReviewSentiment.jsx`](src/Presentation/Dashboard/components/ReviewSentiment.jsx) | [`src/Presentation/Dashboard/page/Dashboard.jsx`](src/Presentation/Dashboard/page/Dashboard.jsx) |
| `Terlaris` | [`src/Presentation/Dashboard/components/Terlaris.jsx`](src/Presentation/Dashboard/components/Terlaris.jsx) | [`src/Presentation/Dashboard/page/Dashboard.jsx`](src/Presentation/Dashboard/page/Dashboard.jsx) |

### Presentation / Dashboard / page

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `Dashboard` | [`src/Presentation/Dashboard/page/Dashboard.jsx`](src/Presentation/Dashboard/page/Dashboard.jsx) | [`src/App.jsx`](src/App.jsx) |

### Presentation / Menus / components

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `DeleteMenuDialog` | [`src/Presentation/Menus/components/DeleteMenuDialog.jsx`](src/Presentation/Menus/components/DeleteMenuDialog.jsx) | [`src/Presentation/Menus/components/MenuFormModal.jsx`](src/Presentation/Menus/components/MenuFormModal.jsx) |
| `MenuAvailabilitySwitch` | [`src/Presentation/Menus/components/MenuAvailabilitySwitch.jsx`](src/Presentation/Menus/components/MenuAvailabilitySwitch.jsx) | [`src/Presentation/Menus/components/MenuTable.jsx`](src/Presentation/Menus/components/MenuTable.jsx) |
| `MenuCategoryFilters` | [`src/Presentation/Menus/components/MenuCategoryFilters.jsx`](src/Presentation/Menus/components/MenuCategoryFilters.jsx) | [`src/Presentation/Menus/page/Menu.jsx`](src/Presentation/Menus/page/Menu.jsx) |
| `MenuFormModal` | [`src/Presentation/Menus/components/MenuFormModal.jsx`](src/Presentation/Menus/components/MenuFormModal.jsx) | [`src/Presentation/Menus/page/Menu.jsx`](src/Presentation/Menus/page/Menu.jsx) |
| `MenuNotice` | [`src/Presentation/Menus/components/MenuNotice.jsx`](src/Presentation/Menus/components/MenuNotice.jsx) | [`src/Presentation/Menus/page/Menu.jsx`](src/Presentation/Menus/page/Menu.jsx) |
| `MenuStatusFilter` | [`src/Presentation/Menus/components/MenuStatusFilter.jsx`](src/Presentation/Menus/components/MenuStatusFilter.jsx) | [`src/Presentation/Menus/page/Menu.jsx`](src/Presentation/Menus/page/Menu.jsx) |
| `MenuTable` | [`src/Presentation/Menus/components/MenuTable.jsx`](src/Presentation/Menus/components/MenuTable.jsx) | [`src/Presentation/Menus/page/Menu.jsx`](src/Presentation/Menus/page/Menu.jsx) |

### Presentation / Menus / page

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `Menu` | [`src/Presentation/Menus/page/Menu.jsx`](src/Presentation/Menus/page/Menu.jsx) | [`src/App.jsx`](src/App.jsx) |

### Presentation / NotFound / page

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `NotFound` | [`src/Presentation/NotFound/page/NotFound.jsx`](src/Presentation/NotFound/page/NotFound.jsx) | [`src/App.jsx`](src/App.jsx) |

### Presentation / Panduan / components

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `GuideExamples` | [`src/Presentation/Panduan/components/GuideExamples.jsx`](src/Presentation/Panduan/components/GuideExamples.jsx) | [`src/Presentation/Panduan/components/PanduanContent.jsx`](src/Presentation/Panduan/components/PanduanContent.jsx) |
| `GuideSection` | [`src/Presentation/Panduan/components/GuideSection.jsx`](src/Presentation/Panduan/components/GuideSection.jsx) | [`src/Presentation/Panduan/components/PanduanContent.jsx`](src/Presentation/Panduan/components/PanduanContent.jsx) |
| `PanduanContent` | [`src/Presentation/Panduan/components/PanduanContent.jsx`](src/Presentation/Panduan/components/PanduanContent.jsx) | [`src/Presentation/Akun/page/Akun.jsx`](src/Presentation/Akun/page/Akun.jsx) |

### Presentation / Riwayat / components

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `EditTransactionModal` | [`src/Presentation/Riwayat/components/EditTransactionModal.jsx`](src/Presentation/Riwayat/components/EditTransactionModal.jsx) | [`src/Presentation/Riwayat/page/Riwayat.jsx`](src/Presentation/Riwayat/page/Riwayat.jsx) |
| `RiwayatBalance` | [`src/Presentation/Riwayat/components/RiwayatBalance.jsx`](src/Presentation/Riwayat/components/RiwayatBalance.jsx) | [`src/Presentation/Riwayat/page/Riwayat.jsx`](src/Presentation/Riwayat/page/Riwayat.jsx) |
| `RiwayatFilterSheet` | [`src/Presentation/Riwayat/components/RiwayatFilterSheet.jsx`](src/Presentation/Riwayat/components/RiwayatFilterSheet.jsx) | [`src/Presentation/Riwayat/page/Riwayat.jsx`](src/Presentation/Riwayat/page/Riwayat.jsx) |
| `TransactionDetailSheet` | [`src/Presentation/Riwayat/components/TransactionDetailSheet.jsx`](src/Presentation/Riwayat/components/TransactionDetailSheet.jsx) | [`src/Presentation/Riwayat/page/Riwayat.jsx`](src/Presentation/Riwayat/page/Riwayat.jsx) |
| `TransactionHistory` | [`src/Presentation/Riwayat/components/TransactionHistory.jsx`](src/Presentation/Riwayat/components/TransactionHistory.jsx) | [`src/Presentation/Riwayat/page/Riwayat.jsx`](src/Presentation/Riwayat/page/Riwayat.jsx) |
| `TransactionHistoryRow` | [`src/Presentation/Riwayat/components/TransactionHistoryRow.jsx`](src/Presentation/Riwayat/components/TransactionHistoryRow.jsx) | [`src/Presentation/Riwayat/components/TransactionHistory.jsx`](src/Presentation/Riwayat/components/TransactionHistory.jsx) |
| `TransactionUndoToast` | [`src/Presentation/Riwayat/components/TransactionUndoToast.jsx`](src/Presentation/Riwayat/components/TransactionUndoToast.jsx) | [`src/Presentation/Riwayat/page/Riwayat.jsx`](src/Presentation/Riwayat/page/Riwayat.jsx) |

### Presentation / Riwayat / page

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `Riwayat` | [`src/Presentation/Riwayat/page/Riwayat.jsx`](src/Presentation/Riwayat/page/Riwayat.jsx) | [`src/App.jsx`](src/App.jsx) |

### Presentation / Ulasan / components

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `AddReviewModal` | [`src/Presentation/Ulasan/components/AddReviewModal.jsx`](src/Presentation/Ulasan/components/AddReviewModal.jsx) | [`src/Presentation/Ulasan/page/Ulasan.jsx`](src/Presentation/Ulasan/page/Ulasan.jsx) |
| `ReviewCard` | [`src/Presentation/Ulasan/components/ReviewCard.jsx`](src/Presentation/Ulasan/components/ReviewCard.jsx) | [`src/Presentation/Ulasan/components/ReviewList.jsx`](src/Presentation/Ulasan/components/ReviewList.jsx) |
| `ReviewList` | [`src/Presentation/Ulasan/components/ReviewList.jsx`](src/Presentation/Ulasan/components/ReviewList.jsx) | [`src/Presentation/Ulasan/page/Ulasan.jsx`](src/Presentation/Ulasan/page/Ulasan.jsx) |
| `ReviewStats` | [`src/Presentation/Ulasan/components/ReviewStats.jsx`](src/Presentation/Ulasan/components/ReviewStats.jsx) | [`src/Presentation/Ulasan/page/Ulasan.jsx`](src/Presentation/Ulasan/page/Ulasan.jsx) |
| `UlasanToast` | [`src/Presentation/Ulasan/components/UlasanToast.jsx`](src/Presentation/Ulasan/components/UlasanToast.jsx) | [`src/Presentation/Ulasan/page/Ulasan.jsx`](src/Presentation/Ulasan/page/Ulasan.jsx) |

### Presentation / Ulasan / page

| Modul | Lokasi | Dipakai langsung oleh |
|---|---|---|
| `Ulasan` | [`src/Presentation/Ulasan/page/Ulasan.jsx`](src/Presentation/Ulasan/page/Ulasan.jsx) | [`src/App.jsx`](src/App.jsx) |

## Komponen dan API yang Diekspor oleh Modul UI

| Lokasi | Ekspor komponen / API |
|---|---|
| `src/components/ui/button.jsx` | `Button`, `buttonVariants` |
| `src/components/ui/bubble.jsx` | `BubbleGroup`, `Bubble`, `BubbleContent`, `BubbleReactions` |
| `src/components/ui/calendar.jsx` | `Calendar`, `CalendarDayButton` |
| `src/components/ui/card.jsx` | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter` |
| `src/components/ui/chart.jsx` | `ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartLegend`, `ChartLegendContent`, `ChartStyle` |
| `src/components/ui/collapsible.jsx` | `Collapsible`, `CollapsibleTrigger`, `CollapsibleContent` |
| `src/components/ui/input-group.jsx` | `InputGroup`, `InputGroupAddon`, `InputGroupButton`, `InputGroupText`, `InputGroupInput`, `InputGroupTextarea` |
| `src/components/ui/input.jsx` | `Input` |
| `src/components/ui/message-scroller.jsx` | `MessageScrollerProvider`, `MessageScroller`, `MessageScrollerViewport`, `MessageScrollerContent`, `MessageScrollerItem`, `MessageScrollerButton`, `useMessageScroller`, `useMessageScrollerScrollable`, `useMessageScrollerVisibility` |
| `src/components/ui/message.jsx` | `MessageGroup`, `Message`, `MessageAvatar`, `MessageContent`, `MessageFooter`, `MessageHeader` |
| `src/components/ui/popover.jsx` | `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverHeader`, `PopoverTitle`, `PopoverDescription` |
| `src/components/ui/select.jsx` | `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem` |
| `src/components/ui/textarea.jsx` | `Textarea` |
| `src/components/ui/trace.jsx` | `Trace`, `TraceLine`, `TraceIcon`, `TraceTitle`, `TraceDescription`, `TraceCollapsible`, `TraceCollapsibleTrigger`, `TraceCollapsibleContent` |

Komponen helper di dalam modul fitur: `Navigation.jsx` (`MobileChatButton`), `Onboarding.jsx` (`OnboardingDialog`), `BubbleChat.jsx` (`AssistantSteps`), `ChatMessageList.jsx` (`ScrollToMessage`, `DateSeparator`), `ChatHistoryStatus.jsx` (`LoadingLine`), dan `ChatDraftForm.jsx` (`DraftForm`, `IncomeDraftForm`).

## Status Temuan Duplikasi dan Tumpang-Tindih

### Sudah dikonsolidasikan

1. **Pemilih tanggal harian:** `common/DateSelect.jsx` menggantikan `CatatanDateSelect` dan `RiwayatDateSelect`. Variant `segments`/`compact`, error, tanggal panjang, dan tanggal ringkas dipilih lewat props.
2. **Segmentasi kanal transaksi:** `common/ChannelSegments.jsx` menggantikan versi Catatan dan Riwayat. Semantiknya `radiogroup/radio` karena kontrol ini memilih satu nilai form, bukan berpindah panel.
3. **Shell dialog Base UI:** `common/SheetDialog.jsx` menggantikan `CatatanDialog` dan `RiwayatDialog`, serta dipakai `AddReviewModal`, `IncomeSection`, dan sheet Riwayat. Tema dan lebar tetap dari `className`.
4. **Modul tidak terpakai:** `DateRangeFilter.jsx`, `ui/item.jsx`, dan `ui/separator.jsx` (hanya dipakai `item`) dihapus.
5. **Sentimen:** hitungan angka, persentase, dan lebar bar dipusatkan di `utils/reviews.js` (`buildSentimentSummary`, `computeSentimentSummary`) dan dipakai `ReviewSentiment` serta `ReviewStats`.

### Sengaja dibiarkan

- **Toast:** `CatatanNotice`, `MenuNotice`, dan `UlasanToast` punya bentuk notice, warna, dan action yang berbeda (`actions[]` dengan `Link`, `action` tunggal, `tone` vs `type`). Kerangka bersama akan butuh banyak prop; ekstrak bila toast keempat muncul. `MenuNotice` sudah memakai pola timer yang sama dengan `UlasanToast` (ref callback diperbarui di effect).
- **Tampilan ringkasan sentimen:** layout `ReviewSentiment` (Dashboard) dan `ReviewStats` (Ulasan) berbeda, jadi hanya perhitungannya yang dibagi.
- **Input teks:** `auth/TextInput.jsx` dan `ui/input.jsx` berbeda basis kelas; bukan duplikasi satu banding satu.
- **Modal/dialog:** Seluruh dialog/sheet kini disatukan ke `common/SheetDialog.jsx` (Base UI, `variant="sheet" | "dialog"`); `common/Modal.jsx` dan `MenuDialog.jsx` sudah dihapus.
- **Bar sentimen:** Bar proporsional dan catatan ulasan belum dianalisis dipakai bersama lewat `common/SentimentBar.jsx` di `ReviewSentiment.jsx` dan `ReviewStats.jsx`.

Ekspor UI berikut tidak ditemukan dipakai sebagai JSX di file lain: `BubbleGroup`, `BubbleReactions`, `MessageGroup`, `MessageAvatar`, `MessageFooter`, `MessageHeader`, `TraceDescription`, `ChartLegend`, `ChartLegendContent`, `CardDescription`, `InputGroupText`, dan `InputGroupInput`. Dipertahankan karena bagian dari set komponen shadcn/Base UI.

### Nama yang mirip tetapi bukan duplikasi

- `Presentation/catatan/components/pemasukan/Menu.jsx` merender pilihan item menu untuk pemasukan; `Presentation/Menus/page/Menu.jsx` adalah halaman pengelolaan menu. Nama file sama, tanggung jawab berbeda.
- `DateRangePicker.jsx` (kalender popover rentang tanggal) berbeda fungsi dari `DateInput.jsx` (input native satu tanggal).
- `common/DropdownSelect.jsx` adalah wrapper berorientasi opsi yang memakai primitive `ui/select.jsx`; keduanya berada pada lapisan berbeda, bukan implementasi select yang berdiri sendiri dua kali.

## Metode dan Batas Audit

- Inventaris mengambil semua file `src/**/*.jsx` dan mencocokkan import alias `@/` serta import relatif di file JavaScript Client.
- Pemakaian langsung berarti modul diimpor secara statis. Peta ini tidak menjalankan browser dan tidak menguji perilaku runtime.
- Setelah konsolidasi, `eslint .` dan `vite build` bersih. Tampilan belum diuji manual di browser.
