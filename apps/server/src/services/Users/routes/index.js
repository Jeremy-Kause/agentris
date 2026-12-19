import express from 'express'
import authenticateToken, { authorizeRole } from '../../../middlewares/auth.js'
import validate from '../../../middlewares/validate.js'
import { passwordRateLimiter } from '../../../middlewares/rateLimit.js'
import { changePasswordSchema, createUserSchema } from '../validation/schema.js'
import { changePassword, createStaff, getMe, getUsers } from '../controller/userController.js'

const router = express.Router()

router.get('/auth/me', authenticateToken, getMe)
router.patch(
  '/auth/me/password',
  authenticateToken,
  validate(changePasswordSchema),
  passwordRateLimiter,
  changePassword,
)
router.get('/users', authenticateToken, authorizeRole('owner'), getUsers)
router.post(
  '/users',
  authenticateToken,
  authorizeRole('owner'),
  validate(createUserSchema),
  createStaff,
)

export default router
