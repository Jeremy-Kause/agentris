import bcrypt from 'bcryptjs'
import * as userRepository from '../repositories/userRepository.js'
import { formatUser, generateNextUserId } from '../utils/userFormatter.js'
import * as authRepository from '../../Authentication/repositories/authRepository.js'
import { hashToken } from '../../Authentication/utils/authHelpers.js'
import { ConflictError, InvariantError, NotFoundError } from '../../../exceptions/index.js'
import { REFRESH_TOKEN_COOKIE } from '../../../security/cookieOptions.js'
import response from '../../../utils/response.js'

export const getUsers = async (req, res) => {
  const users = await userRepository.findAllUsers()

  return response(res, 200, 'Daftar akun berhasil diambil', {
    users: users.map((user) => formatUser(user, { includeCreatedAt: true })),
  })
}

// Endpoint ini hanya membuat akun staf. Akun pemilik dibuat lewat `npm run prisma:seed`.
export const createStaff = async (req, res) => {
  const { nama, email, password } = req.validate

  const existing = await userRepository.findUserByEmail(email)
  if (existing) {
    throw new ConflictError('Email sudah terdaftar')
  }

  const latest = await userRepository.findLatestUser()
  const id = generateNextUserId(latest?.id)
  const passwordHash = await bcrypt.hash(password, 10)

  const created = await userRepository.createUser({
    id,
    nama,
    email,
    passwordHash,
    role: 'staff',
  })

  return response(res, 201, 'Akun staf berhasil dibuat', {
    user: formatUser(created, { includeCreatedAt: true }),
  })
}

export const getMe = async (req, res) => {
  const user = await userRepository.findUserById(req.user.id)

  if (!user) {
    throw new NotFoundError('Pengguna tidak ditemukan')
  }

  return response(res, 200, 'Profil berhasil diambil', formatUser(user))
}

// Password lama yang salah dijawab 400, bukan 401: klien menganggap 401 sebagai sesi habis.
export const changePassword = async (req, res) => {
  const { passwordLama, passwordBaru } = req.validate

  const user = await userRepository.findUserById(req.user.id)
  if (!user) {
    throw new NotFoundError('Pengguna tidak ditemukan')
  }

  const isValid = await bcrypt.compare(passwordLama, user.passwordHash)
  if (!isValid) {
    throw new InvariantError('Password sekarang salah')
  }

  await userRepository.updatePasswordHash(user.id, await bcrypt.hash(passwordBaru, 10))

  const currentToken = req.cookies?.[REFRESH_TOKEN_COOKIE]
  await authRepository.revokeOtherRefreshTokens(user.id, currentToken && hashToken(currentToken))

  return response(res, 200, 'Password berhasil diganti')
}
