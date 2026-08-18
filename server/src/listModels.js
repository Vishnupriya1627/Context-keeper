import 'dotenv/config';
import fetch from 'node-fetch';

console.log('API key exists:', !!process.env.GEMINI_API_KEY);
console.log('API key length:', process.env.GEMINI_API_KEY?.length);
console.log('API key prefix:', process.env.GEMINI_API_KEY?.slice(0, 6));

const response = await fetch(
  `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`
);

const data = await response.json();

if (!response.ok) {
  console.error(data);
  process.exit(1);
}

for (const model of data.models || []) {
  if (model.supportedGenerationMethods?.includes('generateContent')) {
    console.log({
      name: model.name,
      displayName: model.displayName,
      inputTokenLimit: model.inputTokenLimit,
      outputTokenLimit: model.outputTokenLimit,
    });
  }
}