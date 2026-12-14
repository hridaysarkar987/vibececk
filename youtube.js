

const YOUTUBE_API_KEY = 'MyApi'; 

let currentVideoId = null;


async function searchYouTube(track, artist) {
  const query = encodeURIComponent(`${track} ${artist} official`);
  const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${query}&type=video&maxResults=1&key=${YOUTUBE_API_KEY}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error('YouTube API error');

  const data = await res.json();
  const videoId = data.items?.[0]?.id?.videoId;
  return videoId || null;
}


function embedYouTube(containerId, videoId, trackName, artist) {
  const container = document.getElementById(containerId);
  if (!container) return;

  currentVideoId = videoId;

  container.innerHTML = `
    <div class="youtube-now-playing">Now playing: ${trackName} — ${artist}</div>
    <div class="youtube-embed-wrap">
      <iframe
        src="https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen>
      </iframe>
    </div>
  `;
}


async function playTrack(containerId, track, artist) {
  const container = document.getElementById(containerId);
  if (!container) return;

  
  container.innerHTML = `
    <div class="youtube-searching">
      <span>🔍</span> Searching for "${track}" by ${artist}...
    </div>
  `;

  try {
    if (YOUTUBE_API_KEY === 'YOUR_YOUTUBE_API_KEY_HERE') {
   
      const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(track + ' ' + artist)}`;
      container.innerHTML = `
        <div class="youtube-error">
          🎵 <strong>${track}</strong> by ${artist}<br/><br/>
          <a href="${searchUrl}" target="_blank" style="color:var(--accent)">▶ Search on YouTube ↗</a><br/>
          <small style="margin-top:.5rem;display:block;opacity:.6">Add your YouTube API key in js/youtube.js to enable inline playback</small>
        </div>
      `;
      return;
    }

    const videoId = await searchYouTube(track, artist);

    if (videoId) {
      embedYouTube(containerId, videoId, track, artist);
    } else {
      container.innerHTML = `<div class="youtube-error">Could not find "${track}" on YouTube. Try clicking another track.</div>`;
    }
  } catch (err) {
    const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(track + ' ' + artist)}`;
    container.innerHTML = `
      <div class="youtube-error">
        YouTube search unavailable.<br/>
        <a href="${searchUrl}" target="_blank" style="color:var(--accent);margin-top:.5rem;display:inline-block">▶ Open on YouTube ↗</a>
      </div>
    `;
  }
}


async function autoPlayFirst(containerId, playlist) {
  if (!playlist?.length) return;
  const first = playlist[0];
  await playTrack(containerId, first.track, first.artist);
}
