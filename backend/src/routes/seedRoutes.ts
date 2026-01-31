import { Router } from 'express';
import { seedDatabase } from '../controllers/seedController';

const router = Router();

// @route   POST /api/seed
// @desc    Seed database with test users
// @access  Public (should be protected in production)
router.post('/', seedDatabase);

export default router;
