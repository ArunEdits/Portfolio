// 07-video-stage — classic script: shares top-level names with the other js/site files, so keep the load order in index.html
const reelWorks = [
  {
    code: 'DU-0TdeEs9V',
    url: 'https://www.instagram.com/reel/DU-0TdeEs9V/?fqnt=dndiaWV0czIwa2hz',
    title: 'Instagram Reel Edit 01',
    tag: 'Short-Form Edit · Instagram',
    badge: 'REEL 01',
    desc: 'Short-form vertical cut, paced for the first-second hook and a clean loop.',
    // cover: 'Assets/Reels/DU-0TdeEs9V.webp', // add a 9:16 cover image and uncomment
  },
  {
    code: 'DU0lznOEqRN',
    url: 'https://www.instagram.com/reel/DU0lznOEqRN/?evlk=bmluOGZsYWVyMGxv',
    title: 'Instagram Reel Edit 02',
    tag: 'Short-Form Edit · Instagram',
    badge: 'REEL 02',
    desc: 'Beat-synced vertical edit with punchy transitions and on-screen type.',
    // cover: 'Assets/Reels/DU0lznOEqRN.webp', // add a 9:16 cover image and uncomment
  },
  {
    code: 'DUVh3K0EiIF',
    url: 'https://www.instagram.com/reel/DUVh3K0EiIF/?dmpr=MWV0dmFtNXNmb2cxNQ==',
    title: 'Instagram Reel Edit 03',
    tag: 'Short-Form Edit · Instagram',
    badge: 'REEL 03',
    desc: 'Story-driven reel that keeps the hold rate high to the very last frame.',
    // cover: 'Assets/Reels/DUVh3K0EiIF.webp', // add a 9:16 cover image and uncomment
  },
  {
    code: 'DYt_pYEN8Wh',
    url: 'https://www.instagram.com/reel/DYt_pYEN8Wh/?avpt=MWxwcGZ1eGw1d2wzYw==',
    title: 'Instagram Reel Edit 04',
    tag: 'Short-Form Edit · Instagram',
    badge: 'REEL 04',
    desc: 'Fast social cut built for Instagram Reels, sound-on and sound-off.',
    // cover: 'Assets/Reels/DYt_pYEN8Wh.webp', // add a 9:16 cover image and uncomment
  },
];

const youtubeGrid = document.getElementById('youtubeGrid');
const inlineCinemaStage = document.getElementById('inlineCinemaStage');
const inlineCinemaPosterBtn = document.getElementById('inlineCinemaPosterBtn');
const inlineCinemaPosterImg = document.getElementById('inlineCinemaPosterImg');
const inlineCinemaFrame = document.getElementById('inlineCinemaFrame');
const inlineCinemaTitle = document.getElementById('inlineCinemaTitle');
const inlineCinemaMeta = document.getElementById('inlineCinemaMeta');
const inlineCinemaExtLink = document.getElementById('inlineCinemaExtLink');
const inlineCinemaPlayBtn = document.getElementById('inlineCinemaPlayBtn');
const inlineCinemaPlayLabel = document.getElementById('inlineCinemaPlayLabel');
const inlineCinemaPlaylist = document.getElementById('inlineCinemaPlaylist');

const shortCutLabels = [
  '01 · The Chaser',
  '02 · Creation Of The Gods',
  '03 · Viduthalai BTS',
  '04 · Wandering Earth 2',
  '05 · Vijay Birthday',
];

let activeYoutubeItem = youtubeWorks[0];
let youtubeCards = [];
let playlistBtns = [];

function selectInlineVideo(item, autoplay) {
  activeYoutubeItem = item;
  const idx = Math.max(0, youtubeWorks.findIndex((w) => w.id === item.id));
  inlineCinemaTitle.textContent = item.title;
  inlineCinemaMeta.textContent = `${item.channel} · Cut 0${idx + 1} / 0${youtubeWorks.length}`;
  inlineCinemaExtLink.href = item.url;
  inlineCinemaPosterImg.onerror = () => {
    inlineCinemaPosterImg.onerror = null;
    inlineCinemaPosterImg.src = `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`;
  };
  inlineCinemaPosterImg.src = `https://i.ytimg.com/vi/${item.id}/maxresdefault.jpg`;
  inlineCinemaPosterImg.alt = item.title;

  playlistBtns.forEach(({ btn, data }) => {
    const isCurrent = data.id === item.id;
    btn.classList.toggle('is-active', isCurrent);
    btn.setAttribute('aria-pressed', String(isCurrent));
  });

  youtubeCards.forEach(({ card, statusEl, data }) => {
    const isCurrent = data.id === item.id;
    card.classList.toggle('is-playing', isCurrent);
    card.setAttribute('aria-pressed', String(isCurrent));
    statusEl.textContent = isCurrent && autoplay ? 'Playing ●' : 'Play';
  });

  inlineCinemaPlayLabel.textContent = autoplay ? 'Playing ●' : 'Play';

  if (autoplay) {
    if (window.location.protocol === 'file:') {
      inlineCinemaPlayLabel.textContent = 'Play';
      inlineCinemaMeta.textContent = `${item.channel} · Local file:// blocks YouTube embeds — serve over http://localhost or click YouTube ↗`;
      return;
    }
    inlineCinemaPosterBtn.classList.add('hidden');
    inlineCinemaFrame.classList.remove('hidden');
    inlineCinemaFrame.src = `https://www.youtube.com/embed/${item.id}?autoplay=1&rel=0&playsinline=1`;
    const stageRect = inlineCinemaStage.getBoundingClientRect();
    if (stageRect.top < 72 || stageRect.top > window.innerHeight * 0.75) {
      inlineCinemaStage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  } else {
    inlineCinemaFrame.removeAttribute('src');
    inlineCinemaFrame.classList.add('hidden');
    inlineCinemaPosterBtn.classList.remove('hidden');
  }
}

inlineCinemaPosterBtn.addEventListener('click', () => {
  if (activeYoutubeItem) selectInlineVideo(activeYoutubeItem, true);
});
inlineCinemaPlayBtn.addEventListener('click', () => {
  if (activeYoutubeItem) selectInlineVideo(activeYoutubeItem, true);
});

playlistBtns = youtubeWorks.map((item, idx) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.setAttribute('aria-pressed', String(idx === 0));
  btn.className = 'work-playlist-btn shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full font-label text-label-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-glow';
  btn.textContent = shortCutLabels[idx] || `0${idx + 1} · ${item.title}`;
  btn.addEventListener('click', () => selectInlineVideo(item, true));
  return { btn, data: item };
});
inlineCinemaPlaylist.replaceChildren(...playlistBtns.map((entry) => entry.btn));

youtubeCards = youtubeWorks.map((item, idx) => {
  const cardBtn = document.createElement('button');
  cardBtn.type = 'button';
  cardBtn.setAttribute('aria-pressed', String(idx === 0));
  cardBtn.setAttribute('aria-label', `Play ${item.title} in cinema player`);
  cardBtn.className = 'youtube-card w-full text-left group rounded-xl overflow-hidden bg-deep-navy/45 backdrop-blur-xl border border-ice-glow/25 hover:border-ice-glow/65 hover:shadow-[0_18px_48px_rgba(25,81,252,0.3)] transition-[border-color,box-shadow,transform] duration-state-change hover:-translate-y-1 flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-glow';

  const media = document.createElement('div');
  media.className = 'aspect-video w-full relative overflow-hidden bg-abyss-black';

  const img = document.createElement('img');
  img.onerror = () => {
    img.onerror = null;
    img.src = `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`;
  };
  img.src = `https://i.ytimg.com/vi/${item.id}/maxresdefault.jpg`;
  img.alt = item.title;
  img.decoding = 'async';
  img.className = 'absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300';

  const overlay = document.createElement('div');
  overlay.className = 'absolute inset-0 bg-gradient-to-t from-abyss-black/85 via-abyss-black/10 to-transparent pointer-events-none';
  media.append(img, overlay);

  const body = document.createElement('div');
  body.className = 'p-4 flex-1 flex flex-col justify-between gap-3 w-full';

  const titleEl = document.createElement('h5');
  titleEl.className = 'font-title text-title-md text-on-surface line-clamp-2';
  titleEl.textContent = item.title;

  const footer = document.createElement('div');
  footer.className = 'flex items-center justify-between gap-2 pt-2 border-t border-outline-variant/35';
  const chanEl = document.createElement('span');
  chanEl.className = 'font-label text-label-sm text-ice-glow/85';
  chanEl.textContent = item.channel;

  const ctaWrap = document.createElement('span');
  ctaWrap.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cobalt-blue/45 border border-ice-glow/35 font-label text-label-sm text-frost-blue group-hover:bg-electric-blue/90 transition-colors';
  ctaWrap.innerHTML = '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v14l11-7-11-7z"/></svg>';
  const ctaEl = document.createElement('span');
  ctaEl.className = 'yt-card-status';
  ctaEl.textContent = 'Play';
  ctaWrap.appendChild(ctaEl);

  footer.append(chanEl, ctaWrap);
  body.append(titleEl, footer);
  cardBtn.append(media, body);
  cardBtn.addEventListener('click', () => selectInlineVideo(item, true));
  return { card: cardBtn, statusEl: ctaEl, data: item };
});

youtubeGrid.replaceChildren(...youtubeCards.map((entry) => entry.card));
if (youtubeWorks.length) selectInlineVideo(youtubeWorks[0], false);
