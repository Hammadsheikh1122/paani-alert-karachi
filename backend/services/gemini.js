import { CATEGORIES } from '../models/index.js';
const SYSTEM = `You help Karachi residents with water problems, conservation and flood preparedness.
Give short, safe, practical advice. Never claim a complaint was sent to any government department.
Reply ONLY in valid JSON (no markdown): {"reply":string,"category":one of ${CATEGORIES.join('|')} or null,"summary":string or null}`;
const fallback = { reply: 'AI is unavailable right now. Note the location, problem and duration. Stay away from floodwater and electric wires.', category: null, summary: null, fallback: true };
export async function assist(message) {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return fallback;
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      signal: AbortSignal.timeout(45000),
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        model: process.env.GEMINI_MODEL?.trim() || 'gemini-4-hydrogen',
        input: `${SYSTEM}\n\nUser message: ${message}`
      })
    });
    if (!r.ok) { console.error(`Gemini ${r.status}:`, await r.text()); return fallback; }
    const data = await r.json();
    const stepText = (data.steps || [])
      .filter(s => s.type === 'model_output')
      .flatMap(s => s.content || [])
      .map(c => c.text || '')
      .join('');
    const raw = (stepText || data.outputs?.map(o => o.text || '').join('') || data.output?.text || data.text || '')
      .replace(/```json|```/g, '')
      .trim();
    const match = raw.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(match ? match[0] : raw);
    return {
      reply: parsed.reply || raw || fallback.reply,
      category: CATEGORIES.includes(parsed.category) ? parsed.category : null,
      summary: parsed.summary ?? null
    };
  } catch (e) {
    console.error('Gemini error:', e.message);
    return fallback;
  }
}
