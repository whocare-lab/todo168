(() => {
  'use strict';

  const SCENES = [
    {
      id: 'plane',
      label: '紙飛機',
      ctaText: '送你一張車票',
      href: '/station/',
      external: false,
      themeColor: '#26314c',
    },
    {
      id: 'roof',
      label: '屋頂',
      ctaText: '用工具',
      href: 'https://whocare-lab.github.io/animation-lab/toolbox/',
      external: true,
      themeColor: '#3b4a5e',
    },
    {
      id: 'jiufen',
      label: '九份',
      ctaText: '讀文章',
      href: 'https://vocus.cc/salon/iiStone',
      external: true,
      themeColor: '#9bc0d6',
    },
    {
      id: 'maple',
      label: '楓樹鞦韆',
      ctaText: '看 Threads',
      href: 'https://www.threads.com/@iistone_1',
      external: true,
      themeColor: '#7a4a2a',
    },
  ];

  // Parallax depth multipliers per layer (sky -> mid -> char -> fg)
  const LAYER_DEPTH = {
    sky: 0.14,
    mid: 0.42,
    char: 0.82,
    fg: 1.24,
  };

  const stage = document.getElementById('stage');
  const track = document.getElementById('scenesTrack');
  const sceneEls = Array.from(document.querySelectorAll('.scene'));
  const tabEls = Array.from(document.querySelectorAll('.scene-tab'));
  const prevBtn = document.getElementById('navPrev');
  const nextBtn = document.getElementById('navNext');
  const ctaBtn = document.getElementById('ctaBtn');
  const ctaLabel = document.getElementById('ctaLabel');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduceMotion = reducedMotionQuery.matches;
  reducedMotionQuery.addEventListener?.('change', (e) => {
    reduceMotion = e.matches;
    render(currentPos, 0, 0);
  });

  // Continuous scene position: 0 = Plane, 1 = Roof, 2 = Jiufen, 3 = Maple
  let activeIndex = 0;
  let currentPos = 0;
  let targetPos = 0;
  let isDragging = false;
  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let startPos = 0;
  let lockAxis = null; // 'x' | 'y' | null
  let rafId = null;

  // Subtle pointer parallax on desktop (normalized -1..1)
  let tiltX = 0;
  let tiltY = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function updateUI(index) {
    const sc = SCENES[index];
    stage.dataset.scene = String(index);

    ctaLabel.textContent = sc.ctaText;
    ctaBtn.href = sc.href;
    if (sc.external) {
      ctaBtn.target = '_blank';
      ctaBtn.rel = 'noopener noreferrer';
    } else {
      ctaBtn.removeAttribute('target');
      ctaBtn.removeAttribute('rel');
    }

    if (themeMeta) {
      themeMeta.setAttribute('content', sc.themeColor);
    }

    tabEls.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', selected ? 'true' : 'false');
      tab.tabIndex = selected ? 0 : -1;
    });

    sceneEls.forEach((el, i) => {
      el.classList.toggle('is-active', i === index);
      el.setAttribute('aria-hidden', i === index ? 'false' : 'true');
    });
  }

  function render(pos, tx, ty) {
    const vw = window.innerWidth || 390;

    sceneEls.forEach((el, i) => {
      const delta = i - pos; // 0 when active, +1 to right, -1 to left
      const absDelta = Math.abs(delta);

      if (absDelta > 1.35) {
        el.style.visibility = 'hidden';
        return;
      }
      el.style.visibility = 'visible';

      if (reduceMotion) {
        // Reduced motion: crisp crossfade, zero sliding or parallax
        el.style.transform = 'translate3d(0, 0, 0)';
        el.style.opacity = String(clamp(1 - absDelta, 0, 1));
        el.querySelectorAll('.layer').forEach((layer) => {
          layer.style.transform = 'translate3d(0, 0, 0)';
        });
        return;
      }

      // Slide scene container horizontally
      // The incoming scene slides over the outgoing one with a soft, painted edge
      const baseShiftPx = (delta < 0 ? delta * 0.6 : delta) * vw;
      const fade = delta > 0 && delta < 1 ? Math.min(0.4 * (1 - delta), delta) * 100 : 0;
      const mask = fade > 0.2 ? `linear-gradient(90deg, transparent 0%, #000 ${fade.toFixed(1)}%)` : 'none';
      el.style.webkitMaskImage = mask;
      el.style.maskImage = mask;
      el.style.transform = `translate3d(${baseShiftPx.toFixed(2)}px, 0, 0)`;
      el.style.opacity = '1';

      // Apply multi-layer parallax offset relative to container
      el.querySelectorAll('.layer').forEach((layer) => {
        const key = layer.dataset.layer;
        const depth = LAYER_DEPTH[key] ?? 0.5;
        // Swipe parallax: deeper layers lag behind, foreground moves faster
        const swipeOffset = delta * vw * (depth - 0.55) * 0.2;
        // Subtle pointer parallax on active scene (desktop)
        const tiltOffsetX = tx * depth * 14 * (1 - clamp(absDelta, 0, 1));
        const tiltOffsetY = ty * depth * 9 * (1 - clamp(absDelta, 0, 1));
        layer.style.transform = `translate3d(${(swipeOffset + tiltOffsetX).toFixed(2)}px, ${tiltOffsetY.toFixed(2)}px, 0)`;
      });
    });
  }

  function tick() {
    let needsMore = false;

    if (!isDragging) {
      const diff = targetPos - currentPos;
      if (Math.abs(diff) > 0.002 && !reduceMotion) {
        currentPos += diff * 0.24;
        needsMore = true;
      } else {
        currentPos = targetPos;
      }
    }

    if (!reduceMotion) {
      const dx = targetTiltX - tiltX;
      const dy = targetTiltY - tiltY;
      if (Math.abs(dx) > 0.002 || Math.abs(dy) > 0.002) {
        tiltX += dx * 0.1;
        tiltY += dy * 0.1;
        needsMore = true;
      } else {
        tiltX = targetTiltX;
        tiltY = targetTiltY;
      }
    } else {
      tiltX = 0;
      tiltY = 0;
    }

    render(currentPos, tiltX, tiltY);

    if (needsMore || isDragging) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  function scheduleTick() {
    if (rafId === null) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function goTo(index, instant = false) {
    const wrapped = ((index % SCENES.length) + SCENES.length) % SCENES.length;
    activeIndex = wrapped;
    targetPos = wrapped;
    if (instant || reduceMotion) {
      currentPos = wrapped;
    }
    updateUI(activeIndex);
    scheduleTick();
  }

  // Expose helper for deep links (?scene=0|1|2|3 or #plane|#roof|#jiufen|#maple)
  function readInitialScene() {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('scene');
    if (q !== null) {
      const n = Number(q);
      if (!Number.isNaN(n) && n >= 0 && n < SCENES.length) return n;
      const byId = SCENES.findIndex((s) => s.id === q);
      if (byId >= 0) return byId;
    }
    const hash = window.location.hash.replace('#', '');
    if (hash) {
      const byHash = SCENES.findIndex((s) => s.id === hash);
      if (byHash >= 0) return byHash;
    }
    return 0;
  }

  // Pointer / Touch swipe handling
  track.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isDragging = true;
    pointerId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    startPos = currentPos;
    lockAxis = null;
    track.classList.add('is-dragging');
    track.setPointerCapture?.(e.pointerId);
    scheduleTick();
  });

  track.addEventListener('pointermove', (e) => {
    if (!isDragging || e.pointerId !== pointerId) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (lockAxis === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      lockAxis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }
    if (lockAxis !== 'x') return;

    const vw = Math.max(window.innerWidth || 390, 280);
    let nextPos = startPos - dx / vw;
    // Gentle rubber-band resistance at edges
    if (nextPos < 0) nextPos *= 0.32;
    if (nextPos > SCENES.length - 1) {
      nextPos = SCENES.length - 1 + (nextPos - (SCENES.length - 1)) * 0.32;
    }
    currentPos = nextPos;
    scheduleTick();
  });

  function endDrag(e) {
    if (!isDragging || (pointerId !== null && e.pointerId !== pointerId)) return;
    isDragging = false;
    pointerId = null;
    track.classList.remove('is-dragging');

    const delta = currentPos - startPos;
    let nextIdx = activeIndex;
    if (delta > 0.14) {
      nextIdx = Math.min(SCENES.length - 1, activeIndex + 1);
    } else if (delta < -0.14) {
      nextIdx = Math.max(0, activeIndex - 1);
    }
    goTo(nextIdx);
  }

  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);

  // Subtle mouse parallax on desktop
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || isDragging || reduceMotion) return;
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    targetTiltX = ((e.clientX / vw) - 0.5) * 2;
    targetTiltY = ((e.clientY / vh) - 0.5) * 2;
    scheduleTick();
  }, { passive: true });

  // Tabs & Arrow buttons
  tabEls.forEach((tab, idx) => {
    tab.addEventListener('click', () => goTo(idx));
  });
  prevBtn.addEventListener('click', () => goTo(activeIndex - 1));
  nextBtn.addEventListener('click', () => goTo(activeIndex + 1));

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (card.open || pick.open || !welcome.hidden) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(activeIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(activeIndex + 1);
    }
  });

  window.addEventListener('resize', () => {
    render(currentPos, tiltX, tiltY);
  }, { passive: true });

  // Background songs: try at once; phones only allow sound after the first touch
  const SONGS = ['fly', 'sunset', 'lamp', 'cape', 'water'];
  const soundBtn = document.getElementById('soundBtn');
  const soundLabel = document.getElementById('soundLabel');
  const song = new Audio();
  song.preload = 'none';
  // Random order, never the song that opened the last visit
  let lastSong = '';
  try { lastSong = localStorage.getItem('home-last-song') || ''; } catch { /* private mode */ }
  const shuffle = (avoid) => {
    const a = SONGS.map((n) => [Math.random(), n]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
    if (a[0] === avoid) a.push(a.shift());
    return a;
  };
  let queue = shuffle(lastSong);
  let songIndex = 0;
  try { localStorage.setItem('home-last-song', queue[0]); } catch { /* private mode */ }
  let muted = false; // every visit starts with music
  const GESTURES = ['touchend', 'pointerup', 'click', 'keydown'];

  function showSound() {
    soundLabel.textContent = muted ? '開音樂' : (song.paused ? '播放' : '靜音');
    soundBtn.setAttribute('aria-pressed', String(muted));
    soundBtn.classList.toggle('is-off', muted);
  }
  function playSong() {
    if (muted || document.hidden) return;
    if (!song.src) song.src = `home/song-${queue[songIndex]}.mp3`;
    song.play().catch(() => {}).finally(showSound);
  }
  function onGesture(e) {
    if (soundBtn.contains(e.target) || (e.target.closest && e.target.closest('a'))) return;
    if (song.paused) playSong();
  }
  song.addEventListener('playing', () => {
    GESTURES.forEach((g) => window.removeEventListener(g, onGesture, true));
    showSound();
  });
  song.addEventListener('ended', () => {
    songIndex += 1;
    if (songIndex >= queue.length) { queue = shuffle(queue[queue.length - 1]); songIndex = 0; }
    song.src = `home/song-${queue[songIndex]}.mp3`;
    playSong();
  });
  GESTURES.forEach((g) => window.addEventListener(g, onGesture, true));
  soundBtn.addEventListener('click', () => {
    if (!muted && song.paused) { playSong(); return; }
    muted = !muted;
    if (muted) { song.pause(); showSound(); } else playSong();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) song.pause(); else playSong();
  });
  window.addEventListener('pagehide', () => song.pause());
  window.addEventListener('pageshow', (e) => { if (e.persisted) playSong(); });
  showSound();
  playSong();

  // Welcome letter: once per visit; lighting it also starts the song
  const welcome = document.getElementById('welcome');
  const enter = document.getElementById('enter');
  let greeted = false;
  try { greeted = sessionStorage.getItem('greeted') === '1'; } catch { /* private mode */ }
  if (!greeted) {
    welcome.hidden = false;
    stage.inert = true;
    enter.focus({ preventScroll: true });
    const leave = () => {
      if (welcome.classList.contains('is-leaving')) return;
      try { sessionStorage.setItem('greeted', '1'); } catch { /* private mode */ }
      stage.inert = false;
      playSong();
      welcome.classList.add('is-leaving');
      setTimeout(() => { welcome.hidden = true; }, reduceMotion ? 0 : 900);
    };
    welcome.addEventListener('click', leave);
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') leave(); });
  }

  // Business card
  const card = document.getElementById('card');
  document.getElementById('cardOpen').addEventListener('click', () => card.showModal());
  document.getElementById('cardClose').addEventListener('click', () => card.close());
  card.addEventListener('click', (e) => { if (e.target === card) card.close(); });

  // 抽一篇：整副洗牌後依序抽，抽完才重洗，不會連續重複
  const pick = document.getElementById('pick');
  const pickBody = document.getElementById('pickBody');
  let deck = [];
  function draw() {
    if (!deck.length) {
      const last = document.getElementById('pickRead').href;
      deck = window.ARTICLES.map((a) => [Math.random(), a]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
      if (last.endsWith(deck[deck.length - 1][0])) deck.unshift(deck.pop());
    }
    const [id, cat, title] = deck.pop();
    document.getElementById('pickCat').textContent = cat;
    document.getElementById('pickTitle').textContent = title;
    document.getElementById('pickRead').href = `https://vocus.cc/article/${id}`;
    if (!reduceMotion) pickBody.animate([{ opacity: 0, transform: 'translateY(14px) rotate(-1.5deg)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
  document.getElementById('pickOpen').addEventListener('click', () => { draw(); pick.showModal(); });
  document.getElementById('pickNext').addEventListener('click', draw);
  document.getElementById('pickClose').addEventListener('click', () => pick.close());
  pick.addEventListener('click', (e) => { if (e.target === pick) pick.close(); });

  // Initialize
  goTo(readInitialScene(), true);
})();
