// ══════════════════════════════════════════
//  history.js — Mood History & Calendar
//  Tech: localStorage API (100% free, offline)
//  Stores vibe history, renders calendar heatmap
// ══════════════════════════════════════════

const HISTORY_KEY = 'vibecheck_history';
const MAX_HISTORY = 90; // keep last 90 entries

// ── Save a vibe to localStorage
function saveVibeToHistory(moodInput, vibeData) {
  const history = getHistory();
  const entry = {
    id: Date.now(),
    date: new Date().toISOString(),
    input: moodInput,
    moodName: vibeData.moodName,
    moodEmoji: vibeData.moodEmoji,
    bannerColors: vibeData.bannerColors,
    intensity: vibeData.intensity
  };
  history.unshift(entry); // newest first
  // Trim to max
  if (history.length > MAX_HISTORY) history.splice(MAX_HISTORY);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

// ── Get all history from localStorage
function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
  } catch {
    return [];
  }
}

// ── Clear all history
function clearHistory() {
  if (!confirm('Clear all mood history? This cannot be undone.')) return;
  localStorage.removeItem(HISTORY_KEY);
  renderHistoryPanel();
}

// ── Toggle the history panel open/close
function toggleHistoryPanel() {
  const panel = document.getElementById('historyPanel');
  const overlay = document.getElementById('historyOverlay');
  const isOpen = panel.classList.contains('open');

  if (!isOpen) {
    renderHistoryPanel();
    panel.classList.add('open');
    overlay.classList.add('open');
  } else {
    panel.classList.remove('open');
    overlay.classList.remove('open');
  }
}

// ── Render the full history panel (calendar + list)
function renderHistoryPanel() {
  renderCalendar();
  renderHistoryList();
}

// ── Render 30-day calendar heatmap
function renderCalendar() {
  const container = document.getElementById('historyCalendar');
  if (!container) return;

  const history = getHistory();

  // Build a map of date -> entry
  const dateMap = {};
  history.forEach(entry => {
    const d = new Date(entry.date);
    const key = d.toDateString();
    if (!dateMap[key]) dateMap[key] = entry;
  });

  // Generate last 35 days
  const days = [];
  for (let i = 34; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d);
  }

  container.innerHTML = `
    <div class="calendar-title">Last 35 Days</div>
    <div class="calendar-grid">
      ${days.map(d => {
        const key = d.toDateString();
        const entry = dateMap[key];
        const dayNum = d.getDate();
        return entry
          ? `<div class="cal-day has-vibe" title="${entry.moodName} — ${key}" onclick="scrollToNothing()">
               <span class="cal-emoji">${entry.moodEmoji}</span>
             </div>`
          : `<div class="cal-day" title="${key}">${dayNum}</div>`;
      }).join('')}
    </div>
  `;
}

function scrollToNothing() {} // placeholder for cal-day click

// ── Render history list
function renderHistoryList() {
  const container = document.getElementById('historyList');
  if (!container) return;

  const history = getHistory();

  if (!history.length) {
    container.innerHTML = `<div class="history-empty">No vibes yet.<br/>Check your first mood! ✦</div>`;
    return;
  }

  container.innerHTML = history.map(entry => {
    const date = new Date(entry.date);
    const dateStr = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    const gradStyle = entry.bannerColors?.length
      ? `background: linear-gradient(135deg, ${entry.bannerColors.join(', ')})`
      : '';

    return `
      <div class="history-item" style="border-left: 3px solid ${entry.bannerColors?.[0] || 'var(--accent)'}">
        <div class="history-item-top">
          <span class="history-item-emoji">${entry.moodEmoji}</span>
          <span class="history-item-mood">${entry.moodName}</span>
          <span class="history-item-date">${dateStr}</span>
        </div>
        <div class="history-item-input">${truncateHistory(entry.input, 80)}</div>
      </div>
    `;
  }).join('');
}

function truncateHistory(str, max) {
  return str?.length > max ? str.slice(0, max) + '…' : (str || '');
}
