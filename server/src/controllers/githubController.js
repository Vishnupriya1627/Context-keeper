import User from '../models/User.js';
import Session from '../models/Session.js';
import Project from '../models/Project.js';
import { 
  getGitHubAccessToken, 
  getGitHubUser, 
  getGitHubRepos,
  getGitHubCommits,
  getCommitDetails
} from '../services/githubService.js';
import { analyzeCodeChanges } from '../services/aiService.js';

export const connectGitHub = async (req, res) => {
  try {
    const { code } = req.body;

    // Exchange code for access token
    const accessToken = await getGitHubAccessToken(code);
    
    // Get GitHub user info
    const githubUser = await getGitHubUser(accessToken);

    // Update user with GitHub info
    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        githubAccessToken: accessToken,
        githubUsername: githubUser.login,
      },
      { new: true }
    ).select('-password');

    res.json({ 
      message: 'GitHub connected successfully',
      user 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getRepos = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user.githubAccessToken) {
      return res.status(400).json({ message: 'GitHub not connected' });
    }

    const repos = await getGitHubRepos(user.githubAccessToken);

    res.json(repos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const importFromGitHub = async (req, res) => {
  try {
    const { repoName, owner } = req.body;
    const user = await User.findById(req.user.id);

    if (!user.githubAccessToken) {
      return res.status(400).json({ message: 'GitHub not connected' });
    }

    // Get commits from the repo
    const commits = await getGitHubCommits(user.githubAccessToken, owner, repoName);

    // Create or find project
    let project = await Project.findOne({
      name: repoName,
      userId: req.user.id,
    });

    if (!project) {
      project = await Project.create({
        name: repoName,
        description: `Imported from GitHub: ${owner}/${repoName}`,
        userId: req.user.id,
      });
    }

    // Import commits as sessions with AI analysis
    const sessions = [];
    const commitsToImport = commits.slice(0, 10); // Import last 10 commits (reduced for AI processing)

    for (const commit of commitsToImport) {
      try {
        // Fetch the actual code diff
        const diff = await getCommitDetails(user.githubAccessToken, owner, repoName, commit.sha);
        
        // Use AI to analyze what was actually done
        console.log(`Analyzing commit: ${commit.commit.message}`);
        const aiDescription = await analyzeCodeChanges(diff, commit.commit.message);
        
        const session = await Session.create({
          projectId: project._id,
          userId: req.user.id,
          description: aiDescription || commit.commit.message, // Use AI description
          codeChanges: diff.substring(0, 5000), // Store first 5000 chars of diff
          notes: `Original commit: "${commit.commit.message}"\nAuthor: ${commit.commit.author.name}\nSHA: ${commit.sha.substring(0, 7)}`,
          createdAt: new Date(commit.commit.author.date),
        });
        sessions.push(session);
      } catch (error) {
        console.error(`Error processing commit ${commit.sha}:`, error);
        // If AI fails, fall back to original commit message
        const session = await Session.create({
          projectId: project._id,
          userId: req.user.id,
          description: commit.commit.message,
          codeChanges: `Commit: ${commit.sha.substring(0, 7)}`,
          notes: `Author: ${commit.commit.author.name}\nDate: ${commit.commit.author.date}`,
          createdAt: new Date(commit.commit.author.date),
        });
        sessions.push(session);
      }
    }

    // Update project session count
    project.sessionCount = sessions.length;
    await project.save();

    res.json({
      message: `Imported and analyzed ${sessions.length} commits from ${repoName}`,
      project,
      sessionsImported: sessions.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const disconnectGitHub = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        githubAccessToken: null,
        githubUsername: null,
      },
      { new: true }
    ).select('-password');

    res.json({ 
      message: 'GitHub disconnected successfully',
      user 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};