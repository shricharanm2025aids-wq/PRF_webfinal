import express from 'express';
import { body } from 'express-validator';
import { 
  getProfile, 
  updateProfile, 
  getDashboardData 
} from '../controllers/userController';
import { authMiddleware } from '../middleware/auth';

const router = express.Router();

// All routes are protected
router.use(authMiddleware);

// Validation rules
const profileUpdateValidation = [
  body('personalDetails.name')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Name must be at least 2 characters'),
  body('personalDetails.phoneNumber')
    .optional()
    .matches(/^[0-9]{10}$/)
    .withMessage('Phone number must be 10 digits'),
  body('personalDetails.age')
    .optional()
    .isInt({ min: 18, max: 100 })
    .withMessage('Age must be between 18 and 100'),
  body('personalDetails.gender')
    .optional()
    .isIn(['male', 'female', 'other'])
    .withMessage('Gender must be male, female, or other')
];

// Routes
router.get('/profile', getProfile);
router.put('/profile', profileUpdateValidation, updateProfile);
router.get('/dashboard', getDashboardData);

export default router;
