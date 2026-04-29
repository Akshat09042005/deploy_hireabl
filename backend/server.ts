import 'dotenv/config'

import express, { Application } from 'express'
import cors from 'cors'
import session from 'express-session'
import passport from 'passport'

import { initPassport } from './services/passport.service.js'
import authRoutes from './routes/auth.js'
import employeeRoutes from './routes/employee.js'
import employerRoutes from './routes/employer.js'
import userRoutes from './routes/user.js'
import { verifyJWT } from './middleware/verifyJWT.js'
import { notFound } from './middleware/notFound.js'
import { errorHandler } from './middleware/errorHandler.js'

// ✅ IMPORTANT: only ONE PORT (number)
const PORT = Number(process.env.PORT) || 5051
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173'

const app: Application = express()

// ✅ CORS
app.use(cors({
  origin: FRONTEND_URL,
  credentials: true,
}))

// ✅ Body parser
app.use(express.json())

// ⚠️ SESSION (ok for now, warning is fine)
app.use(session({
  secret: process.env.SESSION_SECRET || 'secretkey',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: process.env.NODE_ENV === 'production' },
}))

// ✅ Passport
app.use(passport.initialize())
app.use(passport.session())

initPassport(passport)

// ✅ Routes
app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/user', verifyJWT, userRoutes)
app.use('/api/v1/employer', verifyJWT, employerRoutes)
app.use('/api/v1/employee', verifyJWT, employeeRoutes)

// ✅ Error handlers
app.use(notFound)
app.use(errorHandler)

// ✅ CRITICAL FIX (for EC2 access)
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`)
})