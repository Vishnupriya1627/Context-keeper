import fetch from 'node-fetch';

const MODEL = 'models/gemini-flash-latest';
const BASE_URL = `https://generativelanguage.googleapis.com/v1beta/${MODEL}:generateContent`;

const callGemini = async (prompt) => {
  const response = await fetch(
    `${BASE_URL}?key=${process.env.GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }]
          }
        ]
      })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    console.error('Gemini API error response:', data);
    throw new Error(`Gemini API error: ${response.status}`);
  }

  return (
    data?.candidates?.[0]?.content?.parts
      ?.map(p => p.text)
      .join('') || null
  );
};

/* ===============================
   SESSION SUMMARY
================================ */
export const generateSessionSummary = async (sessionData) => {
  try {
    const prompt = `Summarize this coding session:

Description:
${sessionData.description || 'N/A'}

Code Changes:
${sessionData.codeChanges || 'N/A'}

Notes:
${sessionData.notes || 'N/A'}

Provide a concise summary of what was accomplished.`;

    return (await callGemini(prompt)) || 'Summary generation failed';
  } catch (error) {
    console.error('AI Service Error:', error.message);
    return 'Summary generation failed';
  }
};

/* ===============================
   CODE ANALYSIS
================================ */
export const analyzeCodeChanges = async (diff, commitMessage) => {
  try {
    const truncatedDiff = diff.substring(0, 3000);

    const prompt = `Analyze this code commit and describe what was actually worked on.

Original commit message:
"${commitMessage}"

Code changes:
${truncatedDiff}

Respond in 1–2 clear sentences.`;

    return (await callGemini(prompt)) || commitMessage;
  } catch (error) {
    console.error('AI Code Analysis Error:', error.message);
    return commitMessage;
  }
};

/* ===============================
   QUESTION ANSWERING
================================ */
export const answerQuestion = async (question, sessions) => {
  try {
    const context = sessions.map(s => `
Session (${new Date(s.createdAt).toLocaleDateString()}):
Description: ${s.description || ''}
Notes: ${s.notes || ''}
Code: ${(s.codeChanges || '').substring(0, 500)}
`).join('\n\n');

    const prompt = `Based on these coding sessions, answer the question below.

Sessions:
${context}

Question:
${question}

Provide a helpful answer.`;

    return (await callGemini(prompt)) || 'No answer generated';
  } catch (error) {
    console.error('AI Service Error:', error.message);
    return 'Sorry, I could not process your question at this time.';
  }
};
