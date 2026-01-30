import axios from 'axios';

export const getGitHubAccessToken = async (code) => {
  try {
    const response = await axios.post(
      'https://github.com/login/oauth/access_token',
      {
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      },
      {
        headers: {
          Accept: 'application/json',
        },
      }
    );
    return response.data.access_token;
  } catch (error) {
    throw new Error('Failed to get GitHub access token');
  }
};

export const getGitHubUser = async (accessToken) => {
  try {
    const response = await axios.get('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    throw new Error('Failed to get GitHub user');
  }
};

export const getGitHubRepos = async (accessToken) => {
  try {
    const response = await axios.get('https://api.github.com/user/repos', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      params: {
        sort: 'updated',
        per_page: 100,
      },
    });
    return response.data;
  } catch (error) {
    throw new Error('Failed to get GitHub repositories');
  }
};

export const getGitHubCommits = async (accessToken, owner, repo) => {
  try {
    const response = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/commits`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        params: {
          per_page: 30,
        },
      }
    );
    return response.data;
  } catch (error) {
    throw new Error('Failed to get GitHub commits');
  }
};

export const getCommitDetails = async (accessToken, owner, repo, sha) => {
  try {
    const response = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/commits/${sha}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/vnd.github.v3.diff', // Get the diff format
        },
      }
    );
    return response.data;
  } catch (error) {
    throw new Error('Failed to get commit details');
  }
};