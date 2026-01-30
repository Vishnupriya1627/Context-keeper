import express from 'express';
import {
  connectGitHub,
  getRepos,
  importFromGitHub,
  disconnectGitHub,
} from '../controllers/githubController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/connect', connectGitHub);
router.get('/repos', getRepos);
router.post('/import', importFromGitHub);
router.post('/disconnect', disconnectGitHub);

export default router;