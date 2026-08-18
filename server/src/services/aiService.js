import fetch from 'node-fetch';

const MODEL = 'models/gemini-3.6-flash';
const BASE_URL = `https://generativelanguage.googleapis.com/v1beta/${MODEL}:generateContent`;

const callGemini = async (prompt, retries = 2) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not defined');
    }

    console.log('Calling Gemini...');
    console.log('Model:', MODEL);

    const response = await fetch(
      `${BASE_URL}?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    console.log('Gemini status:', response.status);

    if (!response.ok) {
      console.error(
        'Gemini API error:',
        JSON.stringify(data, null, 2)
      );

      // Retry temporary server errors
      if (response.status === 503 && retries > 0) {
        const delay = (3 - retries) * 1000;

        console.log(
          `Gemini unavailable. Retrying in ${delay / 1000} seconds...`
        );

        await new Promise(resolve => setTimeout(resolve, delay));

        return callGemini(prompt, retries - 1);
      }

      throw new Error(`Gemini API error: ${response.status}`);
    }

    const text = data?.candidates?.[0]?.content?.parts
      ?.map(p => p.text)
      .join('');

    console.log('Gemini response:', text);

    return text || null;

  } catch (error) {
    console.error('Gemini call failed:', error);
    throw error;
  }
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
    const context = sessions
      .map(
        (s, index) => `
Session ${index + 1}
Date: ${new Date(s.createdAt).toLocaleDateString()}

What I worked on:
${s.description || 'N/A'}

Code changes:
${s.codeChanges || 'N/A'}

Notes / blockers:
${s.notes || 'N/A'}

AI Summary:
${s.summary || 'N/A'}
`
      )
      .join('\n-------------------------\n');

    const prompt = `
You are ContextKeeper, an AI coding assistant that helps developers remember
their work and decide what to do next.

You have access to the developer's recent coding sessions.

Your job is to answer the developer's question using the session history below.

IMPORTANT RULES:

1. Use the session history as the primary source of truth.
2. Never claim that something was done, unfinished, or mentioned unless it is
   supported by the session data.
3. Do not invent files, features, code, decisions, blockers, or requirements.
4. When the developer asks "what should I do next?", analyze the recorded
   work and identify the most logical next step.
5. Separate confirmed information from reasonable suggestions.
6. If you are making an inference, clearly indicate that it is a suggestion
   rather than something explicitly recorded.
7. Prioritize blockers and explicitly unfinished work mentioned in the sessions.
8. If no unfinished work or blocker is recorded, suggest the next logical step
   based only on the work that is actually recorded.
9. Explain briefly why you recommend the next step.
10. Keep the answer practical and concise.

RECENT CODING SESSIONS:
${context}

DEVELOPER'S QUESTION:
${question}

Answer the developer's question now.
`;

    return (await callGemini(prompt)) || 'No answer generated';
  } catch (error) {
    console.error('AI Service Error:', error.message);
    return 'Sorry, I could not process your question at this time.';
  }
};