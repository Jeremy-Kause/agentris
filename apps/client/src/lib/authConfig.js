// Bypass sementara selama backend Authentication belum selesai. Hapus/set false setelah login berfungsi.
export const AUTH_GUARD_DISABLED = import.meta.env.VITE_DISABLE_AUTH_GUARD === 'true'
