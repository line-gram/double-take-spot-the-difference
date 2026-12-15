/* Double Take — game logic. Plain script, no libraries, works offline from file:// too. */
'use strict';

const $ = (id) => document.getElementById(id);
const PRAISE = ['Sharp eyes!', 'Got it!', 'Nice spot!', 'Exactly right!', 'Eagle-eyed!', 'Well spotted!', 'That’s the one!'];
const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem('doubletake.' + key); return v === null ? fallback : JSON.parse(v); }
    catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('doubletake.' + key, JSON.stringify(value)); } catch { /* private mode */ }
  },
};

const state = {
  levelIndex: 0,
  found: new Set(),
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  seconds: 0,
  timerId: null,
  playing: false,
  sound: store.get('sound', true),
};

/* ---------- sound: tiny WebAudio blips, no audio files ---------- */
let audioCtx = null;
function blip(freq, dur, type, gain, when) {
  if (!state.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const t = audioCtx.currentTime + (when || 0);
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(gain || 0.12, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* sound is optional */ }
}
const sfx = {
  found() { blip(784, 0.16, 'sine', 0.14); blip(1175, 0.22, 'sine', 0.12, 0.09); },
  miss() { blip(196, 0.22, 'triangle', 0.14); },
  hint() { blip(1047, 0.18, 'sine', 0.10); blip(1319, 0.24, 'sine', 0.10, 0.12); },
  win() { [523, 659, 784, 1047].forEach((f, i) => blip(f, 0.34, 'sine', 0.13, i * 0.13)); },
  click() { blip(587, 0.08, 'sine', 0.07); },
};

/* ---------- helpers ---------- */
function fmtTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return m + ':' + String(s).padStart(2, '0');
}
function currentLevel() { return LEVELS[state.levelIndex]; }
function liveScore() {
  const base = state.found.size * 200;
  const timeBonus = state.found.size === 7 ? Math.max(0, 600 - state.seconds * 2) : 0;
  return Math.max(0, base + timeBonus - state.mistakes * 40 - state.hintsUsed * 60);
}
function starsFor(score) {
  if (state.mistakes === 0 && state.hintsUsed === 0 && state.seconds <= 150) return 3;
  if (score >= 1150) return 3;
  if (score >= 800) return 2;
  return 1;
}
let toastTimer = null;
function toast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 1700);
}
function setTip(message) { $('playTip').textContent = message; }

/* ---------- menu ---------- */
function renderMenu() {
  const wrap = $('levelCards');
  wrap.innerHTML = '';
  LEVELS.forEach((level, i) => {
    const best = store.get('best.' + level.id, null);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'level-card';
    card.innerHTML = `
      <div class="level-preview">${level.scene('menu-' + level.id, false)}</div>
      <div class="level-meta"><h3>${level.name}</h3><span class="badge ${level.badgeClass}">${level.badge}</span></div>
      <p class="level-sub">${level.blurb}</p>
      <div class="level-foot">
        <span class="best-chip">${best
          ? `<span class="stars">${'★'.repeat(best.stars)}${'☆'.repeat(3 - best.stars)}</span> best ${best.score}`
          : '☆☆☆ not played yet'}</span>
        <span class="play-chip">Play →</span>
      </div>`;
    card.addEventListener('click', () => { sfx.click(); startLevel(i); });
    wrap.appendChild(card);
  });
}
function showMenu() {
  stopTimer();
  state.playing = false;
  $('menuScreen').classList.remove('hidden');
  $('playScreen').classList.add('hidden');
  $('winOverlay').classList.add('hidden');
  $('menuBtn').classList.add('hidden');
  renderMenu();
}

/* ---------- play ---------- */
function stopTimer() {
  if (state.timerId !== null) { clearInterval(state.timerId); state.timerId = null; }
}
function startTimer() {
  stopTimer();
  state.timerId = setInterval(() => {
    state.seconds += 1;
    $('timer').textContent = fmtTime(state.seconds);
    $('scoreNow').textContent = liveScore();
  }, 1000);
}
function renderPanels() {
  const level = currentLevel();
  $('panelLeft').innerHTML = level.scene('left-' + level.id, false);
  $('panelRight').innerHTML = level.scene('right-' + level.id, true);
}
function updateHud() {
  const total = currentLevel().diffs.length;
  $('foundCount').textContent = state.found.size + ' / ' + total;
  $('mistakeCount').textContent = state.mistakes;
  $('timer').textContent = fmtTime(state.seconds);
  $('scoreNow').textContent = liveScore();
  $('hintsLeft').textContent = '×' + state.hintsLeft;
  $('hintBtn').disabled = state.hintsLeft <= 0 || !state.playing;
  $('progressBar').style.width = (state.found.size / total) * 100 + '%';
  const dots = $('foundDots');
  dots.innerHTML = '';
  for (let i = 0; i < total; i++) {
    const d = document.createElement('i');
    if (i < state.found.size) d.className = 'on';
    dots.appendChild(d);
  }
  const remaining = total - state.found.size;
  if (state.playing) {
    setTip(remaining === 0 ? 'All seven found!' :
      remaining === 1 ? 'One difference left — you can do it!' :
      remaining + ' differences still hiding. Click either picture.');
  }
}
function startLevel(index) {
  state.levelIndex = index;
  state.found = new Set();
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.seconds = 0;
  state.playing = true;
  const level = currentLevel();
  $('levelName').textContent = level.name;
  const badge = $('levelBadge');
  badge.textContent = level.badge;
  badge.className = 'badge ' + level.badgeClass;
  $('menuScreen').classList.add('hidden');
  $('winOverlay').classList.add('hidden');
  $('playScreen').classList.remove('hidden');
  $('menuBtn').classList.remove('hidden');
  renderPanels();
  updateHud();
  startTimer();
}
function markerOn(panel, diff) {
  const el = document.createElement('div');
  el.className = 'marker';
  el.style.left = (diff.x / 640) * 100 + '%';
  el.style.top = (diff.y / 480) * 100 + '%';
  const size = (diff.r * 2 / 640) * 100;
  el.style.width = size + '%';
  el.style.aspectRatio = '1';
  panel.appendChild(el);
}
function markFound(index) {
  const diff = currentLevel().diffs[index];
  markerOn($('panelLeft'), diff);
  markerOn($('panelRight'), diff);
}
function panelPoint(panel, event) {
  const rect = panel.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 640,
    y: ((event.clientY - rect.top) / rect.height) * 480,
    rect,
  };
}
function nearestDiff(point) {
  let best = -1;
  let bestRatio = Infinity;
  currentLevel().diffs.forEach((diff, i) => {
    if (state.found.has(i)) return;
    const spots = [{ x: diff.x, y: diff.y }];
    if (diff.altX !== undefined) spots.push({ x: diff.altX, y: diff.altY });
    for (const spot of spots) {
      const dist = Math.hypot(point.x - spot.x, point.y - spot.y);
      const ratio = dist / diff.r;
      if (ratio <= 1 && ratio < bestRatio) { bestRatio = ratio; best = i; }
    }
  });
  return best;
}
function onPanelClick(panel, event) {
  if (!state.playing) return;
  const point = panelPoint(panel, event);
  const hit = nearestDiff(point);
  if (hit >= 0) {
    state.found.add(hit);
    markFound(hit);
    sfx.found();
    updateHud();
    if (state.found.size === currentLevel().diffs.length) {
      winLevel();
    } else {
      toast(PRAISE[Math.floor(Math.random() * PRAISE.length)] +
        ' ' + (currentLevel().diffs.length - state.found.size) + ' to go.');
    }
    return;
  }
  state.mistakes += 1;
  sfx.miss();
  const miss = document.createElement('div');
  miss.className = 'miss-mark';
  miss.textContent = '✕';
  miss.style.left = (point.x / 640) * 100 + '%';
  miss.style.top = (point.y / 480) * 100 + '%';
  panel.appendChild(miss);
  setTimeout(() => miss.remove(), 900);
  panel.classList.remove('shake');
  void panel.offsetWidth;
  panel.classList.add('shake');
  updateHud();
}
function useHint() {
  if (!state.playing || state.hintsLeft <= 0) return;
  const remaining = currentLevel().diffs
    .map((diff, i) => i)
    .filter((i) => !state.found.has(i));
  if (remaining.length === 0) return;
  const pick = remaining[Math.floor(Math.random() * remaining.length)];
  const diff = currentLevel().diffs[pick];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  sfx.hint();
  for (const panel of [$('panelLeft'), $('panelRight')]) {
    const ring = document.createElement('div');
    ring.className = 'hint-ring';
    ring.style.left = (diff.x / 640) * 100 + '%';
    ring.style.top = (diff.y / 480) * 100 + '%';
    ring.style.width = ((diff.r * 2.5) / 640) * 100 + '%';
    ring.style.aspectRatio = '1';
    panel.appendChild(ring);
    setTimeout(() => ring.remove(), 2600);
  }
  setTip('Hint: look inside the pulsing ring…');
  updateHud();
  setTimeout(updateHud, 2700);
}

/* ---------- win ---------- */
function winLevel() {
  state.playing = false;
  stopTimer();
  sfx.win();
  const level = currentLevel();
  const score = liveScore();
  const stars = starsFor(score);
  const previous = store.get('best.' + level.id, null);
  if (!previous || score > previous.score) {
    store.set('best.' + level.id, { score, stars });
  }
  $('winStars').innerHTML = [1, 2, 3]
    .map((n) => `<span class="${n <= stars ? 'lit' : ''}">★</span>`).join('');
  $('winTitle').textContent =
    stars === 3 ? 'Picture perfect!' : stars === 2 ? 'Sharp-eyed work!' : 'All seven found!';
  $('winSummary').textContent =
    `You swept “${level.name}” in ${fmtTime(state.seconds)}` +
    (state.mistakes === 0 ? ' without a single wrong click.' : ` with ${state.mistakes} wrong click${state.mistakes === 1 ? '' : 's'}.`);
  $('winScore').textContent = score;
  $('winTime').textContent = fmtTime(state.seconds);
  $('winMistakes').textContent = state.mistakes;
  $('winHints').textContent = state.hintsUsed;
  $('winList').innerHTML = level.diffs.map((d) => `<li>${d.label}</li>`).join('');
  const hasNext = state.levelIndex < LEVELS.length - 1;
  $('winNextBtn').textContent = hasNext ? 'Next picture →' : 'Back to levels ☰';
  setTimeout(() => {
    $('winOverlay').classList.remove('hidden');
    launchConfetti();
  }, 650);
}
function launchConfetti() {
  const canvas = $('confettiCanvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ['#0e9594', '#ff6b5e', '#ffb703', '#7c5cbf', '#37c978', '#ff8fab'];
  const pieces = Array.from({ length: 170 }, () => ({
    x: Math.random() * canvas.width,
    y: -30 - Math.random() * canvas.height * 0.45,
    w: 6 + Math.random() * 7,
    h: 9 + Math.random() * 9,
    vy: 2.1 + Math.random() * 2.8,
    vx: -1.4 + Math.random() * 2.8,
    rot: Math.random() * Math.PI,
    vr: -0.12 + Math.random() * 0.24,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));
  const started = performance.now();
  (function frame(now) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of pieces) {
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (now - started < 3400) requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  })(started);
}

/* ---------- wiring + screenshot presets ---------- */
function applyPresets(params) {
  // Reproducible states for screenshots, e.g. ?level=1&found=4&time=83&hint=1
  if (!params.has('level') && !params.has('screen')) return;
  const level = Math.min(LEVELS.length - 1, Math.max(0, Number(params.get('level') || 0)));
  startLevel(level);
  const foundCount = Math.min(7, Math.max(0, Number(params.get('found') || 0)));
  for (let i = 0; i < foundCount; i++) { state.found.add(i); markFound(i); }
  state.mistakes = Math.max(0, Number(params.get('mistakes') || 0));
  state.seconds = Math.max(0, Number(params.get('time') || 0));
  if (params.get('hint') === '1' && foundCount < 7) {
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    const diff = currentLevel().diffs[foundCount];
    for (const panel of [$('panelLeft'), $('panelRight')]) {
      const ring = document.createElement('div');
      ring.className = 'hint-ring';
      ring.style.left = (diff.x / 640) * 100 + '%';
      ring.style.top = (diff.y / 480) * 100 + '%';
      ring.style.width = ((diff.r * 2.5) / 640) * 100 + '%';
      ring.style.aspectRatio = '1';
      panel.appendChild(ring);
    }
  }
  updateHud();
  if (params.get('screen') === 'win') {
    for (let i = foundCount; i < 7; i++) { state.found.add(i); markFound(i); }
    updateHud();
    winLevel();
  }
}
function init() {
  const soundBtn = $('soundBtn');
  const paintSound = () => { soundBtn.textContent = state.sound ? '🔊 Sound on' : '🔇 Sound off'; };
  paintSound();
  soundBtn.addEventListener('click', () => {
    state.sound = !state.sound;
    store.set('sound', state.sound);
    paintSound();
    if (state.sound) sfx.click();
  });
  $('menuBtn').addEventListener('click', () => { sfx.click(); showMenu(); });
  $('panelLeft').addEventListener('click', (e) => onPanelClick($('panelLeft'), e));
  $('panelRight').addEventListener('click', (e) => onPanelClick($('panelRight'), e));
  $('hintBtn').addEventListener('click', useHint);
  $('restartBtn').addEventListener('click', () => { sfx.click(); startLevel(state.levelIndex); });
  $('winLevelsBtn').addEventListener('click', () => { sfx.click(); showMenu(); });
  $('winReplayBtn').addEventListener('click', () => { sfx.click(); startLevel(state.levelIndex); });
  $('winNextBtn').addEventListener('click', () => {
    sfx.click();
    if (state.levelIndex < LEVELS.length - 1) startLevel(state.levelIndex + 1);
    else showMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'h' || e.key === 'H') useHint();
    if (e.key === 'Escape' && state.playing) showMenu();
  });
  renderMenu();
  applyPresets(new URLSearchParams(window.location.search));
}
document.addEventListener('DOMContentLoaded', init);

/* Exposed for automated play-testing; harmless in normal play. */
window.SPOT = { LEVELS, state, startLevel, showMenu };
