# 🎵 VibeCheck — AI Mood Music Generator

A web app that reads your emotional state and generates a complete music aesthetic — real YouTube playback, a downloadable vibe card, and mood history tracking.

---

## ✨ Features

| Feature | Tech Used | Cost |
|---|---|---|
| AI mood analysis + playlist generation | OpenRouter API (Claude) | Free tier |
| Real YouTube music playback | YouTube Data API v3 | Free (10k req/day) |
| Downloadable vibe card image | HTML5 Canvas API | 100% Free |
| Mood history + 35-day calendar | localStorage | 100% Free |
| Animated UI, cursor glow, orbs | Pure CSS | Free |

---

## 🚀 Setup

### Step 1 — Get your API keys (both free)

**OpenRouter API Key** (for AI):
1. Go to [openrouter.ai](https://openrouter.ai)
2. Sign up → Go to Keys → Create Key
3. Free tier includes Claude access

**YouTube Data API Key** (for music playback):
1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a project → Enable **YouTube Data API v3**
3. Go to Credentials → Create API Key
4. Free: 10,000 units/day

### Step 2 — Add your keys

In `js/api.js`:
```js
const OPENROUTER_API_KEY = 'your-openrouter-key-here';
```

In `js/youtube.js`:
```js
const YOUTUBE_API_KEY = 'your-youtube-api-key-here';
```

### Step 3 — Run it
Just open `index.html` in your browser — no server needed!

---

## 📁 Project Structure

```
vibecheck/
├── index.html          # Main HTML structure
├── css/
│   └── style.css       # All styles, animations, responsive
└── js/
    ├── api.js          # OpenRouter AI API calls
    ├── youtube.js      # YouTube search & embed player
    ├── canvas.js       # Vibe card image generator (Canvas API)
    ├── history.js      # localStorage mood history + calendar
    └── app.js          # Main app logic, glues everything together
```

---

## 🛠 How It Works

1. User types their mood → `app.js` calls `fetchVibeFromAI()` in `api.js`
2. Claude AI returns structured JSON with mood name, playlist, colors, quote
3. `app.js` renders the UI and calls `autoPlayFirst()` in `youtube.js`
4. `youtube.js` searches YouTube API and embeds the video player
5. `canvas.js` draws a shareable PNG card using Canvas API
6. `history.js` saves every vibe to localStorage and renders the calendar
