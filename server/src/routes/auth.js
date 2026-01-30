import express from 'express';
import { register, login, getProfile } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Public routes - NO protect middleware
router.post('/register', register);
router.post('/login', login);

// Protected route - WITH protect middleware
router.get('/profile', protect, getProfile);

export default router;