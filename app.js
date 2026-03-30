// ══════════════════════════════════════════
//  app.js — Main App Logic
//  Glues together: api.js, youtube.js, canvas.js, history.js
// ══════════════════════════════════════════

// ── Cursor glow
document.addEventListener('mousemove', e => {
  const glow = document.getElementById('cursorGlow');
  if (glow) { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; }
});

// ── Char counter
const moodInput = document.getElementById('moodInput');
moodInput.addEventListener('input', () => {
  const len = Math.min(moodInput.value.length, 300);
  if (moodInput.value.length > 300) moodInput.value = moodInput.value.slice(0, 300);
  document.getElementById('charCount').textContent = `${len} / 300`;
});

// ── Enter shortcut
moodInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.ctrlKey) generateVibe();
});

// ── Loader messages
const loaderMsgs = [
  'Tuning into your frequency...',
  'Decoding your emotional signal...',
  'Building your sonic universe...',
  'Curating the perfect vibe...',
  'Searching the archives...'
];
let loaderInterval;

function showLoader() {
  document.getElementById('loader').classList.add('visible');
  let i = 0;
  loaderInterval = setInterval(() => {
    i = (i + 1) % loaderMsgs.length;
    document.getElementById('loaderMsg').textContent = loaderMsgs[i];
  }, 2000);
}
function hideLoader() {
  document.getElementById('loader').classList.remove('visible');
  clearInterval(loaderInterval);
}

// ── Render full output
function renderVibe(data, userInput) {
  const output = document.getElementById('output');

  const bg = `linear-gradient(135deg, ${(data.bannerColors || ['#1a1a2e','#0f3460']).join(', ')})`;
  const tc = data.textColor || '#ffffff';

  // Playlist HTML — each item triggers YouTube playback
  const playlistHTML = (data.playlist || []).map((t, i) => `
    <li onclick="playTrack('youtubeContainer', '${escAttr(t.track)}', '${escAttr(t.artist)}')">
      <span class="track-num">${String(i + 1).padStart(2, '0')}</span>
      <span class="track-name">${esc(t.track)}</span>
      <span class="track-artist">${esc(t.artist)}</span>
      <span class="track-play-icon">▶</span>
    </li>`).join('');

  const tagsHTML = (data.aestheticTags || []).map(tag => `<span class="tag">${esc(tag)}</span>`).join('');
  const paletteHTML = (data.palette || []).map(c => `<div class="palette-swatch" style="background:${c}" title="${c}"></div>`).join('');
  const atmHTML = (data.atmosphere || []).map(item => `<li>${esc(item)}</li>`).join('');

  output.innerHTML = `
    <!-- Mood Banner -->
    <div class="mood-banner" style="background:${bg}; color:${tc}">
      <div class="mood-banner-inner">
        <span class="mood-emoji">${data.moodEmoji}</span>
        <div class="mood-name">${esc(data.moodName)}</div>
        <p class="mood-desc">${esc(data.moodDescription)}</p>
        <div class="mood-intensity">◉ Intensity: ${esc(data.intensity)}</div>
      </div>
    </div>

    <!-- Action buttons -->
    <div class="action-row">
      <button class="share-btn" onclick="openShareModal()">🎨 Download Vibe Card</button>
      <button class="reset-btn-sm" onclick="resetVibe()">✦ New Vibe</button>
    </div>

    <!-- Quote -->
    <div class="quote-card">
      <div class="quote-text">"${esc(data.quote)}"</div>
      <div class="quote-author">— ${esc(data.quoteAuthor)}</div>
    </div>

    <!-- YouTube Player -->
    <div class="youtube-section">
      <div class="youtube-title">🎵 Now Playing — click any track to switch</div>
      <div id="youtubeContainer">
        <div class="youtube-searching">
          <span>🎵</span> Click a track below to play it...
        </div>
      </div>
    </div>

    <!-- Cards Grid -->
    <div class="cards-grid">
      <!-- Playlist -->
      <div class="card">
        <span class="card-icon">🎵</span>
        <div class="card-title">Your Playlist</div>
        <ul class="track-list">${playlistHTML}</ul>
      </div>

      <!-- Right column -->
      <div style="display:flex;flex-direction:column;gap:1.25rem">
        <div class="card">
          <span class="card-icon">✦</span>
          <div class="card-title">Aesthetic</div>
          <div class="tag-cloud">${tagsHTML}</div>
        </div>
        <div class="card">
          <span class="card-icon">🎨</span>
          <div class="card-title">Mood Palette</div>
          <div class="palette">${paletteHTML}</div>
        </div>
        <div class="card">
          <span class="card-icon">🌫</span>
          <div class="card-title">Feels Like</div>
          <ul class="atm-list">${atmHTML}</ul>
        </div>
      </div>
    </div>
  `;

  // Auto-play first track
  autoPlayFirst('youtubeContainer', data.playlist);

  output.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ── Main generate function
async function generateVibe() {
  const mood = moodInput.value.trim();
  if (!mood) {
    moodInput.focus();
    moodInput.style.borderColor = 'rgba(255,93,179,.6)';
    setTimeout(() => moodInput.style.borderColor = '', 1500);
    return;
  }

  const btn = document.getElementById('vibeBtn');
  btn.disabled = true;
  document.getElementById('output').innerHTML = '';
  showLoader();

  try {
    const data = await fetchVibeFromAI(mood);

    hideLoader();

    // Store for canvas
    setVibeDataForCanvas(data);

    // Save to history
    saveVibeToHistory(mood, data);

    // Render
    renderVibe(data, mood);

  } catch (err) {
    hideLoader();
    document.getElementById('output').innerHTML = `
      <div class="error-box">
        ⚠️ <strong>Something went wrong.</strong><br/>
        ${esc(err.message || 'Could not generate vibe. Check your API key in js/api.js')}
      </div>`;
    console.error(err);
  } finally {
    btn.disabled = false;
  }
}

// ── Reset
function resetVibe() {
  document.getElementById('output').innerHTML = '';
  moodInput.value = '';
  document.getElementById('charCount').textContent = '0 / 300';
  document.querySelector('.input-section').scrollIntoView({ behavior: 'smooth' });
}

// ── Escape helpers to prevent XSS
function esc(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function escAttr(str) {
  return String(str || '').replace(/'/g, "\\'").replace(/"/g, '\\"');
}
