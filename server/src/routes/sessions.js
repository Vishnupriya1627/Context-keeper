import express from 'express';
import {
  getSessionsByProject,
  createSession,
  getSessionSummary,
  askQuestionAboutProject,
} from '../controllers/sessionController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Protect all session routes
router.use(protect);

// Routes
router.post('/', createSession);
router.get('/project/:projectId', getSessionsByProject);
router.get('/:sessionId/summary', getSessionSummary);
router.post('/ask', askQuestionAboutProject);

export default router; // Export the router itself
