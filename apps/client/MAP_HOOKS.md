# MAP_HOOKS - Client

> Audit statis custom hook Client per 20 Desember 2026. Pemetaan mencatat lokasi definisi dan pemanggil langsung berdasarkan import source.

## Ringkasan

- Ditemukan 24 custom hook aplikasi yang diekspor dari modul hook; semuanya memiliki pemakai langsung.
- `useChart` adalah hook internal di `components/ui/chart.jsx`, digunakan oleh komponen chart pada file yang sama.
- `components/ui/message-scroller.jsx` mengekspor ulang tiga hook Base UI. Client memakai `useMessageScroller`; `useMessageScrollerScrollable` dan `useMessageScrollerVisibility` tidak ditemukan dipakai.
- Semua modul `src/**/hooks/*.js` yang ditemukan tercatat pada tabel di bawah.

## Alur Hook dan Context

```text
AuthProvider -> AuthContext -> useAuth -> route guards, halaman, dan komponen
ProtectedRoute -> ChatProvider -> useChatBot -> ChatContext -> useChat -> ChatBot/UI pemicu
Halaman -> hook orkestrasi -> hook data/domain -> API
Shared data hooks -> useRemoteData -> loading/error/reload
```

Rantai domain utama:

- `Dashboard page -> useDashboard -> getDashboardRequest + getUlasanRequest`
- `Menu page -> useMenuPage -> useMenuManagement -> useMenus -> useRemoteData`
- `Riwayat page -> useRiwayatPage -> useRiwayat -> useCatatanData -> useRemoteData`
- `Ulasan page -> useUlasanPage -> useUlasan -> useUlasanData -> useRemoteData`
- `Akun page -> useAkunPage -> useUserAccounts -> useRemoteData`
- `ChatProvider -> useChatBot`; draft konfirmasi memakai `ChatDraftForm -> useChatDraft`.

## Inventaris dan Pemakaian

Kolom 'Pemanggil langsung' menunjukkan file yang mengimpor hook dan memanggilnya. File yang dipanggil lewat hook lain tetap tampak sebagai rantai di atas.

### Hook bersama

| Hook | Lokasi | Pemanggil langsung | Tanggung jawab |
|---|---|---|---|
| `useAlert` | [`src/hooks/useAlert.js`](src/hooks/useAlert.js) | [`src/Presentation/Akun/hooks/useAkunPage.js`](src/Presentation/Akun/hooks/useAkunPage.js), [`src/Presentation/ChatBot/hooks/useChatBot.js`](src/Presentation/ChatBot/hooks/useChatBot.js), [`src/Presentation/Riwayat/hooks/useRiwayatPage.js`](src/Presentation/Riwayat/hooks/useRiwayatPage.js) | State notifikasi singkat dengan auto-dismiss dan action show/clear. |
| `useAuth` | [`src/hooks/useAuth.js`](src/hooks/useAuth.js) | [`src/Presentation/Akun/hooks/useAkunPage.js`](src/Presentation/Akun/hooks/useAkunPage.js), [`src/Presentation/Authentication/hooks/useLoginForm.js`](src/Presentation/Authentication/hooks/useLoginForm.js), [`src/Presentation/Dashboard/page/Dashboard.jsx`](src/Presentation/Dashboard/page/Dashboard.jsx), [`src/Presentation/Panduan/hooks/usePanduanPage.js`](src/Presentation/Panduan/hooks/usePanduanPage.js), [`src/Presentation/Ulasan/hooks/useUlasanPage.js`](src/Presentation/Ulasan/hooks/useUlasanPage.js), [`src/Presentation/catatan/components/pemasukan/IncomeSection.jsx`](src/Presentation/catatan/components/pemasukan/IncomeSection.jsx), [`src/components/auth/AccountActions.jsx`](src/components/auth/AccountActions.jsx), [`src/components/auth/GuestRoute.jsx`](src/components/auth/GuestRoute.jsx), [`src/components/auth/OwnerRoute.jsx`](src/components/auth/OwnerRoute.jsx), [`src/components/auth/ProtectedRoute.jsx`](src/components/auth/ProtectedRoute.jsx), [`src/components/layout/Navigation.jsx`](src/components/layout/Navigation.jsx), [`src/components/panduan/Onboarding.jsx`](src/components/panduan/Onboarding.jsx) | Accessor untuk nilai AuthContext: user, status, login/logout, dan sesi. |
| `useCatatanData` | [`src/hooks/useCatatanData.js`](src/hooks/useCatatanData.js) | [`src/Presentation/Riwayat/hooks/useRiwayat.js`](src/Presentation/Riwayat/hooks/useRiwayat.js) | Ambil transaksi sesuai rentang tanggal; reload saat event transaksi berubah. |
| `useChat` | [`src/hooks/useChat.js`](src/hooks/useChat.js) | [`src/Presentation/ChatBot/components/ChatBot.jsx`](src/Presentation/ChatBot/components/ChatBot.jsx), [`src/Presentation/Dashboard/components/DashboardSummary.jsx`](src/Presentation/Dashboard/components/DashboardSummary.jsx), [`src/Presentation/Panduan/components/GuideExamples.jsx`](src/Presentation/Panduan/components/GuideExamples.jsx), [`src/components/layout/Navigation.jsx`](src/components/layout/Navigation.jsx) | Accessor ChatContext yang disediakan ChatProvider. |
| `useMenus` | [`src/hooks/useMenus.js`](src/hooks/useMenus.js) | [`src/Presentation/ChatBot/components/ChatDraftForm.jsx`](src/Presentation/ChatBot/components/ChatDraftForm.jsx), [`src/Presentation/Menus/hooks/useMenuManagement.js`](src/Presentation/Menus/hooks/useMenuManagement.js), [`src/Presentation/Riwayat/components/EditTransactionModal.jsx`](src/Presentation/Riwayat/components/EditTransactionModal.jsx), [`src/Presentation/catatan/components/pemasukan/IncomeSection.jsx`](src/Presentation/catatan/components/pemasukan/IncomeSection.jsx) | Ambil daftar menu dan turunkan daftar menu aktif. |
| `useOnboarding` | [`src/hooks/useOnboarding.js`](src/hooks/useOnboarding.js) | [`src/components/panduan/Onboarding.jsx`](src/components/panduan/Onboarding.jsx) | Simpan status onboarding sekali per akun/perangkat melalui localStorage. |
| `useRemoteData` | [`src/hooks/useRemoteData.js`](src/hooks/useRemoteData.js) | [`src/Presentation/Akun/hooks/useUserAccounts.js`](src/Presentation/Akun/hooks/useUserAccounts.js), [`src/hooks/useCatatanData.js`](src/hooks/useCatatanData.js), [`src/hooks/useMenus.js`](src/hooks/useMenus.js), [`src/hooks/useUlasanData.js`](src/hooks/useUlasanData.js) | Pengelola fetch generik per key, state loading/error, dan reload. |
| `useUlasanData` | [`src/hooks/useUlasanData.js`](src/hooks/useUlasanData.js) | [`src/Presentation/Ulasan/hooks/useUlasan.js`](src/Presentation/Ulasan/hooks/useUlasan.js) | Ambil ulasan berdasar rentang tanggal dan tambahkan label sumber. |

### Hook halaman dan fitur

| Hook | Lokasi | Pemanggil langsung | Tanggung jawab |
|---|---|---|---|
| `useAkunPage` | [`src/Presentation/Akun/hooks/useAkunPage.js`](src/Presentation/Akun/hooks/useAkunPage.js) | [`src/Presentation/Akun/page/Akun.jsx`](src/Presentation/Akun/page/Akun.jsx) | Orkestrasi profil, akun staf, ganti password, logout, dan notifikasi. |
| `useUserAccounts` | [`src/Presentation/Akun/hooks/useUserAccounts.js`](src/Presentation/Akun/hooks/useUserAccounts.js) | [`src/Presentation/Akun/hooks/useAkunPage.js`](src/Presentation/Akun/hooks/useAkunPage.js) | Ambil akun pengguna dan buat akun staf; reload sesudah create berhasil. |
| `useLoginForm` | [`src/Presentation/Authentication/hooks/useLoginForm.js`](src/Presentation/Authentication/hooks/useLoginForm.js) | [`src/Presentation/Authentication/page/Login.jsx`](src/Presentation/Authentication/page/Login.jsx) | State form login, validasi, navigasi, error, dan penghitung lockout. |
| `useBasket` | [`src/Presentation/catatan/hooks/useBasket.js`](src/Presentation/catatan/hooks/useBasket.js) | [`src/Presentation/catatan/components/pemasukan/IncomeSection.jsx`](src/Presentation/catatan/components/pemasukan/IncomeSection.jsx) | State kuantitas menu, item basket, jumlah item, dan total harga. |
| `useCatatanPage` | [`src/Presentation/catatan/hooks/useCatatanPage.js`](src/Presentation/catatan/hooks/useCatatanPage.js) | [`src/Presentation/catatan/page/Catatan.jsx`](src/Presentation/catatan/page/Catatan.jsx) | Orkestrasi tab catatan, tanggal pengeluaran, save/undo, dan notice. |
| `useExpenseForm` | [`src/Presentation/catatan/hooks/useExpenseForm.js`](src/Presentation/catatan/hooks/useExpenseForm.js) | [`src/Presentation/catatan/components/pengeluaran/ExpenseForm.jsx`](src/Presentation/catatan/components/pengeluaran/ExpenseForm.jsx) | State baris pengeluaran dan validasi/build payload form. |
| `useChatBot` | [`src/Presentation/ChatBot/hooks/useChatBot.js`](src/Presentation/ChatBot/hooks/useChatBot.js) | [`src/context/ChatProvider.jsx`](src/context/ChatProvider.jsx) | State chat bersama: pesan, riwayat berpaginasi, kirim, konfirmasi, dan navigasi. |
| `useChatDraft` | [`src/Presentation/ChatBot/hooks/useChatDraft.js`](src/Presentation/ChatBot/hooks/useChatDraft.js) | [`src/Presentation/ChatBot/components/ChatDraftForm.jsx`](src/Presentation/ChatBot/components/ChatDraftForm.jsx) | State draft pemasukan/pengeluaran, validasi baris, total, dan payload. |
| `useDashboard` | [`src/Presentation/Dashboard/hooks/useDashboard.js`](src/Presentation/Dashboard/hooks/useDashboard.js) | [`src/Presentation/Dashboard/page/Dashboard.jsx`](src/Presentation/Dashboard/page/Dashboard.jsx) | Filter tanggal, fetch ringkasan dan ulasan, lalu turunkan chart/sentimen/transaksi. |
| `useMenuManagement` | [`src/Presentation/Menus/hooks/useMenuManagement.js`](src/Presentation/Menus/hooks/useMenuManagement.js) | [`src/Presentation/Menus/hooks/useMenuPage.js`](src/Presentation/Menus/hooks/useMenuPage.js) | Filter katalog, kategori/status, CRUD, dan optimistic toggle ketersediaan. Tidak menyimpan cache katalog sendiri karena `useRemoteData` mempertahankan data lama saat reload. |
| `useMenuPage` | [`src/Presentation/Menus/hooks/useMenuPage.js`](src/Presentation/Menus/hooks/useMenuPage.js) | [`src/Presentation/Menus/page/Menu.jsx`](src/Presentation/Menus/page/Menu.jsx) | State modal, hapus tertunda, notice, dan handler halaman menu. |
| `usePanduanPage` | [`src/Presentation/Panduan/hooks/usePanduanPage.js`](src/Presentation/Panduan/hooks/usePanduanPage.js) | [`src/Presentation/Panduan/components/PanduanContent.jsx`](src/Presentation/Panduan/components/PanduanContent.jsx) | Saring bagian panduan khusus owner berdasarkan user aktif. |
| `useRiwayat` | [`src/Presentation/Riwayat/hooks/useRiwayat.js`](src/Presentation/Riwayat/hooks/useRiwayat.js) | [`src/Presentation/Riwayat/hooks/useRiwayatPage.js`](src/Presentation/Riwayat/hooks/useRiwayatPage.js) | Ambil, kelompokkan, filter, hitung saldo, edit, dan hapus transaksi. |
| `useRiwayatPage` | [`src/Presentation/Riwayat/hooks/useRiwayatPage.js`](src/Presentation/Riwayat/hooks/useRiwayatPage.js) | [`src/Presentation/Riwayat/page/Riwayat.jsx`](src/Presentation/Riwayat/page/Riwayat.jsx) | Orkestrasi edit, delete tertunda/undo, dan alert riwayat. |
| `useUlasan` | [`src/Presentation/Ulasan/hooks/useUlasan.js`](src/Presentation/Ulasan/hooks/useUlasan.js) | [`src/Presentation/Ulasan/hooks/useUlasanPage.js`](src/Presentation/Ulasan/hooks/useUlasanPage.js) | Filter dan ringkas ulasan; create/delete serta reload data. |
| `useUlasanPage` | [`src/Presentation/Ulasan/hooks/useUlasanPage.js`](src/Presentation/Ulasan/hooks/useUlasanPage.js) | [`src/Presentation/Ulasan/page/Ulasan.jsx`](src/Presentation/Ulasan/page/Ulasan.jsx) | Orkestrasi modal ulasan, hak hapus, notice, dan delete dengan undo. |

### Hook internal dan re-export UI

| Hook | Lokasi | Pemakaian |
|---|---|---|
| `useChart` (internal) | `src/components/ui/chart.jsx` | Dipanggil `ChartTooltipContent` dan `ChartLegendContent` dalam modul yang sama untuk membaca konfigurasi chart. |
| `useMessageScroller` | `src/components/ui/message-scroller.jsx` | Dipakai `Presentation/ChatBot/components/ChatMessageList.jsx` untuk scroll ke pesan. |
| `useMessageScrollerScrollable` | `src/components/ui/message-scroller.jsx` | Re-export Base UI; tidak ada pemanggil di source Client. |
| `useMessageScrollerVisibility` | `src/components/ui/message-scroller.jsx` | Re-export Base UI; tidak ada pemanggil di source Client. |
| `useRender` (Base UI) | `@base-ui/react/use-render` | Dipakai `src/components/ui/bubble.jsx`. |

`runMutation` di `src/hooks/useRemoteData.js` adalah helper async, bukan hook. Pemanggilnya: `useAkunPage`, `useCatatanPage`, `useUserAccounts`, `useMenuManagement`, `useRiwayat`, dan `useUlasan`.

## Temuan Audit

### Duplikasi atau tumpang-tindih tanggung jawab

1. **Fetch dashboard dan ulasan:** `useDashboard` mengimplementasikan ulang pola request, cancel saat key berubah, error, dan reload yang juga ditangani `useRemoteData`. Dashboard punya dua stream independen, stale data saat refresh, dan state initial/refresh yang lebih rinci, jadi tanggung jawabnya tidak identik. Bagian fetch ulasan di `useDashboard` juga memanggil `getUlasanRequest` serta `getSourceLabel`, sama seperti `useUlasanData`.
2. **Agregasi sentimen (selesai):** `useDashboard` dan `useUlasan` kini memakai `computeSentimentSummary`/`buildSentimentSummary` dari `utils/reviews.js`. `useDashboard` memakai ringkasan API dashboard hanya sebagai cadangan saat daftar ulasan gagal dimuat.
3. **Undo hapus selama 5 detik:** `useRiwayatPage` dan `useUlasanPage` menyimpan target delete, timer, commit tertunda, dan aksi undo dengan pola serupa. Model datanya berbeda: Riwayat menahan transaksi sebelum commit, sedangkan Ulasan menyembunyikan item optimistis lalu mengembalikannya saat undo/gagal.
4. **Notice dengan auto-dismiss:** `useAlert` mengelola alert bertimer 4 detik. `useCatatanPage` memiliki state notice dan timer 5 detik sendiri; komponen `MenuNotice` dan `UlasanToast` juga mengelola timer di level UI. Ada beberapa tempat yang menangani lifecycle notifikasi, dengan perbedaan action, durasi, dan persistensi.

### Temuan pemakaian data

- `useMenus` dipanggil dari IncomeSection, ChatDraftForm, EditTransactionModal, dan `useMenuManagement`. `useRemoteData` menyimpan state per instance dan tidak memiliki cache/dedup global, sehingga instance yang hidup bersamaan dapat mengirim GET menu terpisah.
- `useRemoteData` dipakai oleh empat wrapper data (`useCatatanData`, `useMenus`, `useUlasanData`, `useUserAccounts`). Ini pemakaian ulang yang baik, bukan duplikasi implementasi.
- `useMenuManagement` memakai `useMenus` sebagai sumber katalog sehingga tidak membuat fetch menu generik kedua di dalam hook itu sendiri.
- Tidak ditemukan custom hook aplikasi yang tidak punya pemanggil langsung. Dua re-export message-scroller di atas belum dipakai, tetapi modulnya sendiri dipakai untuk fitur chat.

### Hooks framework

React built-in dan React Router hooks juga dipakai langsung oleh komponen serta custom hook. Berikut sebaran statis per file; hitungan mencakup panggilan langsung pada source Client.

| Hook framework | File pemakai | Panggilan |
|---|---:|---:|
| `useState` | 42 | 131 |
| `useEffect` | 18 | 24 |
| `useMemo` | 16 | 34 |
| `useCallback` | 7 | 14 |
| `useRef` | 12 | 17 |
| `useId` | 5 | 5 |
| `useContext` | 3 | 3 |
| `useNavigate` (React Router) | 3 | 3 |
| `useLocation` (React Router) | 3 | 3 |
| `useSearchParams` (React Router) | 1 | 1 |

Daftar pemakai langsung untuk custom hook proyek ada pada tabel inventaris; tabel ini merangkum hook framework yang tersebar di banyak komponen.

## Status Rekomendasi

1. **Selesai:** util ringkasan sentimen dipakai `useDashboard` dan `useUlasan`.
2. **Dibiarkan:** wrapper fetch dashboard. `useDashboard` punya dua stream independen dan stale data saat refresh; memaksanya ke `useRemoteData` mengubah perilaku, jadi tunggu ada kebutuhan nyata.
3. **Dibiarkan:** util undo-delete. Hanya dua pemakai dengan model data berbeda (queued delete vs optimistic hide).
4. **Dibiarkan sebagian:** timer notice. `MenuNotice` kini memakai pola ref-callback yang sama dengan `UlasanToast` (tanpa menulis ref saat render). `useAlert` dan `useCatatanPage` tetap terpisah karena durasi dan bentuk notice berbeda.
5. **Dibiarkan:** cache/dedup `useMenus`. Belum ada bukti beban request; tambahkan bila terlihat di jaringan.

## Metode dan Batas Audit

- Audit mencari definisi `useX` di semua file `.js` dan `.jsx` dalam `src`, lalu memetakan import relatif dan alias `@/` ke pemanggil langsung.
- Pemakaian dihitung secara statis dari source; audit tidak menjalankan browser dan tidak mengukur jumlah request saat runtime. Setelah perbaikan, `eslint .` dan `vite build` bersih; belum ada tes otomatis untuk hook ini.
- Temuan duplikasi adalah peluang konsolidasi berdasarkan tanggung jawab dan pola kode; perilaku tiap fitur tetap memiliki variasi yang perlu dipertahankan.
