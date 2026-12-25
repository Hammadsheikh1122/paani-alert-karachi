import { CATEGORIES } from '../models/index.js';
const SYSTEM = `You help Karachi residents with water problems, conservation and flood preparedness.
Give short, safe, practical advice. Never claim a complaint was sent to any government department.
Reply in JSON: {"reply":string,"category":one of ${CATEGORIES.join('|')} or null,"summary":string or null}`;
const fallback = { reply: 'AI is unavailable right now. Note the location, problem and duration. Stay away from floodwater and electric wires.', category: null, summary: null, fallback: true };
export async function assist(message) {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return fallback;
  const models = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', process.env.GEMINI_MODEL?.trim()].filter((v, i, a) => v && a.indexOf(v) === i);
  for (const model of models) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST', signal: AbortSignal.timeout(8000),
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: SYSTEM }] }, contents: [{ parts: [{ text: message }] }], generationConfig: { responseMimeType: 'application/json' } })
      });
      if (!r.ok) { console.error(`Gemini ${model} ${r.status}:`, await r.text()); continue; }
      const data = await r.json();
      return JSON.parse(data.candidates[0].content.parts.map(p => p.text || '').join(''));
    } catch (e) { console.error(`Gemini ${model}:`, e.message); }
  }
  return fallback;
}
