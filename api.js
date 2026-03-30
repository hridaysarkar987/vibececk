// ══════════════════════════════════════════
//  api.js — AI mood analysis via OpenRouter
//  Tech: Fetch API, OpenRouter (free tier)
// ══════════════════════════════════════════

const OPENROUTER_API_KEY = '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'; // 👈 Replace with your key from openrouter.ai

const AI_MODEL = 'anthropic/claude-sonnet-4-5';

function buildPrompt(mood) {
  return `You are a creative music curator and mood analyst. Analyze this mood and generate a music vibe profile.

User's mood: "${mood}"

Reply with ONLY valid JSON (no markdown, no extra text, no backticks):
{
  "moodName": "2-3 word poetic mood name",
  "moodEmoji": "one perfect emoji",
  "moodDescription": "1 sentence describing this emotional state",
  "intensity": "Low or Medium or High or Intense",
  "bannerColors": ["#hex1", "#hex2", "#hex3"],
  "textColor": "#ffffff or #000000 based on banner brightness",
  "playlist": [
    { "track": "Song Name", "artist": "Artist Name" },
    { "track": "Song Name", "artist": "Artist Name" },
    { "track": "Song Name", "artist": "Artist Name" },
    { "track": "Song Name", "artist": "Artist Name" },
    { "track": "Song Name", "artist": "Artist Name" }
  ],
  "aestheticTags": ["tag1","tag2","tag3","tag4","tag5"],
  "palette": ["#hex1","#hex2","#hex3","#hex4","#hex5"],
  "atmosphere": ["sensory detail 1","sensory detail 2","sensory detail 3","sensory detail 4"],
  "quote": "a short evocative quote under 20 words that matches this mood",
  "quoteAuthor": "Author Name or Unknown"
}

Rules:
- Playlist must be REAL, well-known songs that actually exist
- Make palette and banner colors emotionally match the mood
- Keep everything vivid and specific`;
}

async function fetchVibeFromAI(mood) {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`
    },
    body: JSON.stringify({
      model: AI_MODEL,
      max_tokens: 1000,
      messages: [{ role: 'user', content: buildPrompt(mood) }]
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || 'AI API error — check your OpenRouter key');
  }

  const rawText = data.choices?.[0]?.message?.content || '';
  const clean = rawText.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}
