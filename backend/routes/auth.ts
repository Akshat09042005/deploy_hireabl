

import express from 'express'
import passport from 'passport'
import {
  googleCallbackController,
  microsoftCallbackController,
  linkedinCallbackController,
  oauthDebugController,
} from '../controllers/auth.controller.js'
import {
  sendOtpController,
  verifyOtpController,
} from '../controllers/otp.controller.js'
import { oauthLimiter, otpLimiter, verifyOtpLimiter } from '../middleware/rateLimiters.js'

const router = express.Router()
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173'
const OAUTH_FAILURE_REDIRECT = `${FRONTEND_URL}/login?error=oauth_failed`

function sanitizeRole(input: unknown): 'employee' | 'employer' {
  return input === 'employer' ? 'employer' : 'employee'
}


router.post('/otp/send', otpLimiter, sendOtpController)
router.post('/otp/verify', verifyOtpLimiter, verifyOtpController)


router.get('/oauth-debug', oauthDebugController)


router.get('/google', (req, res, next) => {
  const role = sanitizeRole(req.query.role)
  oauthLimiter(req, res, () => {
  passport.authenticate('google', { 
    scope: ['profile', 'email'],
    state: role 
  })(req, res, next)
  })
})

router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: OAUTH_FAILURE_REDIRECT }),
  googleCallbackController,
)


router.get('/microsoft', (req, res, next) => {
  const role = sanitizeRole(req.query.role)
  oauthLimiter(req, res, () => {
  passport.authenticate('microsoft', { 
    prompt: 'select_account',
    state: role
  })(req, res, next)
  })
})

router.get('/microsoft/callback',
  passport.authenticate('microsoft', { failureRedirect: OAUTH_FAILURE_REDIRECT }),
  microsoftCallbackController,
)


router.get('/linkedin', (req, res, next) => {
  const role = sanitizeRole(req.query.role)
  oauthLimiter(req, res, () => {
    passport.authenticate('linkedin', { state: role })(req, res, next)
  })
})

router.get('/linkedin/callback',
  passport.authenticate('linkedin', { failureRedirect: OAUTH_FAILURE_REDIRECT }),
  linkedinCallbackController,
)

export default router