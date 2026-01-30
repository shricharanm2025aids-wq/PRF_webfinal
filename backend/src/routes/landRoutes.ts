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
    .trim()
];

// Routes
router.get('/', getLands);
router.post('/', landValidation, addLand);
router.put('/:landIndex', updateLand);
router.delete('/:landIndex', deleteLand);
router.put('/active/:landIndex', setActiveLand);

export default router;
