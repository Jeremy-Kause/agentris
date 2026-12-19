const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Aturan mengikuti loginSchema & createUserSchema di apps/server/src/services/{Authentication,Users}/docs/README.md.
export function validateLogin({ email, password }) {
  const errors = {}
  if (!email.trim()) {
    errors.email = 'Email wajib diisi.'
  } else if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = 'Format email belum benar.'
  }
  if (!password) {
    errors.password = 'Password wajib diisi.'
  }
  return errors
}

export function validateNewAccount({ nama, email, password }) {
  const errors = validateLogin({ email, password })
  const trimmedName = nama.trim()

  if (!trimmedName) {
    errors.nama = 'Nama wajib diisi.'
  } else if (trimmedName.length < 2 || trimmedName.length > 100) {
    errors.nama = 'Nama harus 2–100 karakter.'
  }

  if (password && (password.length < 8 || password.length > 100)) {
    errors.password = 'Password harus 8–100 karakter.'
  }

  return errors
}

export function validateChangePassword({ passwordLama, passwordBaru }) {
  const errors = {}
  if (!passwordLama) errors.passwordLama = 'Password sekarang wajib diisi.'
  if (!passwordBaru) {
    errors.passwordBaru = 'Password baru wajib diisi.'
  } else if (passwordBaru.length < 8 || passwordBaru.length > 100) {
    errors.passwordBaru = 'Password baru harus 8–100 karakter.'
  } else if (passwordBaru === passwordLama) {
    errors.passwordBaru = 'Password baru harus berbeda dari password sekarang.'
  }
  return errors
}
