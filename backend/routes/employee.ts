

import express from 'express'
import {
  createEmployeeController,
  updateEmployeeProfileController,
  updateEmployeeProfessionalController,
  updateEmployeeEmployerController,
} from '../controllers/employee.controller.js'
import { verifyJWT } from '../middleware/verifyJWT.js'

const router = express.Router()


router.post('/create', createEmployeeController)


router.post('/profile', verifyJWT, updateEmployeeProfileController)


router.post('/professional', verifyJWT, updateEmployeeProfessionalController)


router.post('/employer-details', verifyJWT, updateEmployeeEmployerController)

export default router
