

import express from 'express'
import {
  createEmployeeController,
  updateEmployeeProfileController,
  updateEmployeeProfessionalController,
  updateEmployeeEmployerController,
} from '../controllers/employee.controller'
import { verifyJWT } from '../middleware/verifyJWT'

const router = express.Router()


router.post('/create', createEmployeeController)


router.post('/profile', verifyJWT, updateEmployeeProfileController)


router.post('/professional', verifyJWT, updateEmployeeProfessionalController)


router.post('/employer-details', verifyJWT, updateEmployeeEmployerController)

export default router
