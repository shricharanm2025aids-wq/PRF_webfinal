import express from 'express';
import { body } from 'express-validator';
import { 
  getLands, 
  addLand, 
  updateLand, 
  deleteLand, 
  setActiveLand 
} from '../controllers/landController';
import { authMiddleware } from '../middleware/auth';

const router = express.Router();

// All routes are protected
router.use(authMiddleware);

// Validation rules
const landValidation = [
  body('state')
    .trim()
    .notEmpty()
    .withMessage('State is required'),
  body('city')
    .trim()
    .notEmpty()
    .withMessage('City is required'),
  body('surveyNumber')
    .trim()
    .notEmpty()
    .withMessage('Survey number is required')
    .matches(/^[a-zA-Z0-9\/-]+$/)
    .withMessage('Invalid survey number format'),
  body('address')
    .optional()
    .trim(),
  body('latitude')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be a decimal number between -90 and 90'),
  body('longitude')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be a decimal number between -180 and 180')
];

// Routes
router.get('/', getLands);
router.post('/', landValidation, addLand);
router.put('/:landIndex', updateLand);
router.delete('/:landIndex', deleteLand);
router.put('/active/:landIndex', setActiveLand);

export default router;
