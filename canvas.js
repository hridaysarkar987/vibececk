// ══════════════════════════════════════════
//  canvas.js — Vibe Card Generator
//  Tech: HTML5 Canvas API (100% free, no API needed)
//  Draws a beautiful shareable image card
// ══════════════════════════════════════════

let currentVibeData = null;

// Store vibe data for card generation
function setVibeDataForCanvas(data) {
  currentVibeData = data;
}

// Main function — draws the full vibe card onto the canvas
function drawVibeCard(data) {
  const canvas = document.getElementById('vibeCanvas');
  const ctx = canvas.getContext('2d');
  const W = 800, H = 500;
  canvas.width = W;
  canvas.height = H;

  // ── Background gradient from banner colors
  const grad = ctx.createLinearGradient(0, 0, W, H);
  const colors = data.bannerColors || ['#1a1a2e', '#16213e', '#0f3460'];
  colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // ── Noise overlay for texture
  ctx.save();
  ctx.globalAlpha = 0.04;
  for (let i = 0; i < 8000; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const size = Math.random() * 2;
    ctx.fillStyle = '#fff';
    ctx.fillRect(x, y, size, size);
  }
  ctx.restore();

  // ── Dark overlay at bottom for text readability
  const bottomGrad = ctx.createLinearGradient(0, H * 0.45, 0, H);
  bottomGrad.addColorStop(0, 'rgba(0,0,0,0)');
  bottomGrad.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = bottomGrad;
  ctx.fillRect(0, 0, W, H);

  // ── Text color
  const tc = data.textColor || '#ffffff';

  // ── Emoji (large, top left)
  ctx.font = '72px serif';
  ctx.fillText(data.moodEmoji || '✨', 52, 100);

  // ── Mood Name
  ctx.fillStyle = tc;
  ctx.font = 'italic 700 54px "Georgia", serif';
  ctx.fillText(data.moodName || 'Your Vibe', 52, 175);

  // ── Mood Description
  ctx.fillStyle = tc;
  ctx.globalAlpha = 0.75;
  ctx.font = '400 18px "Arial", sans-serif';
  wrapText(ctx, data.moodDescription || '', 52, 210, W - 104, 26);
  ctx.globalAlpha = 1;

  // ── Intensity badge
  const badgeX = 52, badgeY = 245;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  roundRect(ctx, badgeX, badgeY, 140, 30, 15);
  ctx.fill();
  ctx.fillStyle = tc;
  ctx.font = '700 12px "Arial", sans-serif';
  ctx.letterSpacing = '2px';
  ctx.fillText(`◉ ${(data.intensity || 'Medium').toUpperCase()}`, badgeX + 12, badgeY + 20);
  ctx.letterSpacing = '0px';

  // ── Divider line
  ctx.strokeStyle = `${tc}30`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(52, 295);
  ctx.lineTo(W - 52, 295);
  ctx.stroke();

  // ── Playlist (right side)
  const playlist = data.playlist || [];
  ctx.fillStyle = tc;
  ctx.globalAlpha = 0.5;
  ctx.font = '700 10px "Arial", sans-serif';
  ctx.fillText('PLAYLIST', W - 280, 140);
  ctx.globalAlpha = 1;

  playlist.slice(0, 5).forEach((t, i) => {
    const y = 165 + i * 38;

    // track number
    ctx.fillStyle = tc;
    ctx.globalAlpha = 0.4;
    ctx.font = '400 11px monospace';
    ctx.fillText(String(i + 1).padStart(2, '0'), W - 280, y);
    ctx.globalAlpha = 1;

    // track name
    ctx.fillStyle = tc;
    ctx.font = '600 14px "Arial", sans-serif';
    ctx.fillText(truncateText(t.track, 24), W - 255, y);

    // artist
    ctx.fillStyle = tc;
    ctx.globalAlpha = 0.55;
    ctx.font = '400 11px "Arial", sans-serif';
    ctx.fillText(truncateText(t.artist, 26), W - 255, y + 16);
    ctx.globalAlpha = 1;
  });

  // ── Color palette swatches (bottom)
  const palette = data.palette || [];
  const swatchW = (W - 104) / Math.max(palette.length, 1);
  palette.forEach((color, i) => {
    ctx.fillStyle = color;
    roundRect(ctx, 52 + i * swatchW, H - 70, swatchW - 4, 28, 6);
    ctx.fill();
  });

  // ── Quote (bottom left)
  ctx.fillStyle = tc;
  ctx.globalAlpha = 0.7;
  ctx.font = 'italic 400 14px "Georgia", serif';
  wrapText(ctx, `"${data.quote || ''}"`, 52, H - 90, 380, 20);
  ctx.globalAlpha = 0.45;
  ctx.font = '400 11px monospace';
  ctx.fillText(`— ${data.quoteAuthor || ''}`, 52, H - 35);
  ctx.globalAlpha = 1;

  // ── Branding watermark
  ctx.fillStyle = tc;
  ctx.globalAlpha = 0.3;
  ctx.font = '700 13px "Arial", sans-serif';
  ctx.fillText('vibecheck ✦', W - 110, H - 18);
  ctx.globalAlpha = 1;
}

// ── Open the share modal and draw the card
function openShareModal() {
  if (!currentVibeData) return;
  const modal = document.getElementById('shareModal');
  modal.style.display = 'flex';
  setTimeout(() => drawVibeCard(currentVibeData), 50);
}

function closeShareModal() {
  document.getElementById('shareModal').style.display = 'none';
}

// ── Download the canvas as PNG
function downloadVibeCard() {
  const canvas = document.getElementById('vibeCanvas');
  const link = document.createElement('a');
  link.download = `vibecheck-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

// ── Helpers
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && n > 0) {
      ctx.fillText(line, x, y);
      line = words[n] + ' ';
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, y);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function truncateText(str, max) {
  return str.length > max ? str.slice(0, max) + '…' : str;
}
