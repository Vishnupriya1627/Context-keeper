import Session from '../models/Session.js';
import Project from '../models/Project.js';
import { generateSessionSummary, answerQuestion } from '../services/aiService.js';

// Get all sessions for a project
export const getSessionsByProject = async (req, res) => {
  try {
    const sessions = await Session.find({
      projectId: req.params.projectId,
      userId: req.user.id,
    }).sort({ createdAt: -1 });

    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create a new session
export const createSession = async (req, res) => {
  try {
    const { projectId, description, codeChanges, notes } = req.body;

    const project = await Project.findOne({
      _id: projectId,
      userId: req.user.id,
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const session = await Session.create({
      projectId,
      userId: req.user.id,
      description,
      codeChanges,
      notes,
    });

    // Generate AI summary in background
    generateSessionSummary(session)
      .then(async (summary) => {
        session.summary = summary;
        await session.save();
      })
      .catch(console.error);

    project.sessionCount += 1;
    await project.save();

    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get session summary
export const getSessionSummary = async (req, res) => {
  try {
    const session = await Session.findOne({
      _id: req.params.sessionId,
      userId: req.user.id,
    });

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    if (!session.summary) {
      const summary = await generateSessionSummary(session);
      session.summary = summary;
      await session.save();
    }

    res.json({ summary: session.summary });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Ask AI question about a project
export const askQuestionAboutProject = async (req, res) => {
  try {
    const { projectId, question } = req.body;

    const sessions = await Session.find({
      projectId,
      userId: req.user.id,
    }).sort({ createdAt: -1 }).limit(10);

    if (sessions.length === 0) {
      return res.json({
        answer: 'No sessions found for this project yet. Start logging your work to build context!',
      });
    }

    const answer = await answerQuestion(question, sessions);
    res.json({ answer });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
