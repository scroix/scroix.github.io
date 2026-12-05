/* motion.js: living cat, scroll reveals, homepage ascii field,
   card loop crossfades, inline loop controls, and plate lightbox.
   Animates transform and opacity only; honours prefers-reduced-motion. */
(() => {
'use strict';

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const COARSE = matchMedia('(hover: none), (pointer: coarse)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---- Shared pointer & field state (cat <-> ASCII field) ------------- */
const pointer = { x: -1e4, y: -1e4, lastMove: 0 };
const fieldState = {
  balls: [],
  mouseWeight: 0,
  catField: 0,
  catCenter: null,
  onPointerMove: null,
  updateCat: null,
};

if (!REDUCED) {
  addEventListener('pointermove', e => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.lastMove = performance.now();
    if (fieldState.onPointerMove) fieldState.onPointerMove(pointer.x, pointer.y);
  }, { passive: true });
}

/* ---- 1. The cat ---------------------------------------------------- */
function initCat() {
  const cat = document.querySelector('header .cat');
  if (!cat || REDUCED) return;
  const wrap = cat.closest('.cat-wrap');
  const logo = cat.closest('.logo');
  const eyes = cat.querySelector('.cat-eyes');
  const bodyPath = cat.querySelector('.cat-body');

  /* Header is sticky at top: 0, so cat geometry only changes on resize. */
  const rect = { left: 0, top: 0, cx: 0, cy: 0 };
  function measureCat() {
    const r = cat.getBoundingClientRect();
    rect.left = r.left;
    rect.top = r.top;
    rect.cx = r.left + r.width / 2;
    rect.cy = r.top + r.height / 2;
    fieldState.catCenter = rect;
  }
  measureCat();

  (function blink() {
    setTimeout(() => {
      if (!document.hidden && fieldState.mouseWeight <= 0.35) {
        cat.classList.add('is-blinking');
        setTimeout(() => cat.classList.remove('is-blinking'), 130);
      }
      blink();
    }, 2400 + Math.random() * 4200);
  })();

  let look = '';
  function setLookToward(tx, ty) {
    const dx = tx - rect.cx;
    const dy = ty - rect.cy;
    const d = Math.hypot(dx, dy);
    const next = d < 28 ? '' : `translate(${Math.round(dx / d)} ${Math.round(dy / d)})`;
    if (next === look) return;
    look = next;
    if (next) eyes.setAttribute('transform', next);
    else eyes.removeAttribute('transform');
  }

  /* Precomputed 8x6 ASCII cat tiles partitioned on integer bounds across 40x32
     (col 1 & col 4 on row 2 align directly to the amber SVG eyes). */
  const CAT_ASCII_MAP = [
    '.#..#...',
    '######..',
    '#.##.#..',
    '.####..#',
    '######.#',
    '.#######',
  ];
  const COL_EDGES = [0, 6, 11, 16, 21, 26, 32, 36, 40];
  const COL_X     = [3.5, 8.5, 13.5, 18.5, 23.5, 28.5, 34.0, 38.5];
  const ROW_EDGES = [0, 6, 11, 16, 22, 27, 32];
  const ROW_Y     = [3.5, 8.5, 13.5, 19.0, 24.5, 29.5];

  const TILES = [];
  for (let row = 0; row < 6; row++) {
    const y0 = ROW_EDGES[row];
    const h = ROW_EDGES[row + 1] - y0;
    const gy = ROW_Y[row];
    const line = CAT_ASCII_MAP[row];
    for (let col = 0; col < 8; col++) {
      const x0 = COL_EDGES[col];
      const w = COL_EDGES[col + 1] - x0;
      const gx = COL_X[col];
      const jh = Math.sin(col * 17.13 + row * 31.7) * 43758.5453;
      const bh = Math.sin(col * 12.9898 + row * 78.233) * 43758.5453;
      TILES.push({
        col, row, x0, y0, w, h, gx, gy,
        ink: line[col] === '#',
        jitter: ((jh - Math.floor(jh)) - 0.5) * 6,
        baseBit: (bh - Math.floor(bh)) > 0.5,
      });
    }
  }

  const W = 44;
  const H = 32;
  let dpr = devicePixelRatio || 1;
  let xrayCv = null;
  let xctx = null;
  let solidCv = null;
  let sctx = null;
  let catPath = null;

  function sizeXray() {
    if (!xrayCv) return;
    dpr = devicePixelRatio || 1;
    const pw = Math.round(W * dpr);
    const ph = Math.round(H * dpr);
    if (xrayCv.width !== pw || xrayCv.height !== ph) {
      xrayCv.width = solidCv.width = pw;
      xrayCv.height = solidCv.height = ph;
    }
    xctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    xctx.font = '500 7px "IBM Plex Mono", ui-monospace, Menlo, monospace';
    xctx.textBaseline = 'middle';
    xctx.textAlign = 'center';
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  if (!COARSE && wrap && bodyPath && typeof Path2D === 'function') {
    xrayCv = document.createElement('canvas');
    xrayCv.className = 'cat-xray';
    xrayCv.setAttribute('aria-hidden', 'true');
    wrap.insertBefore(xrayCv, cat);
    xctx = xrayCv.getContext('2d');

    solidCv = document.createElement('canvas');
    sctx = solidCv.getContext('2d');

    catPath = new Path2D(bodyPath.getAttribute('d'));
    sizeXray();
  }

  addEventListener('resize', () => { measureCat(); sizeXray(); }, { passive: true });

  let focusActive = false;
  let targetReveal = 0;
  let reveal = 0;
  let targetLX = 20;
  let targetLY = 16;
  let lensX = 20;
  let lensY = 16;
  let rafId = 0;
  let lastFrame = 0;
  let lastTick = -1;
  let lastHot = false;

  function ensureXrayLoop() {
    if (rafId || !xctx) return;
    lastFrame = performance.now();
    rafId = requestAnimationFrame(stepXray);
  }

  function updateProximity(cx, cy) {
    if (!xctx) return;
    const lx = cx - rect.left;
    const ly = cy - rect.top;
    const inside = lx >= -6 && lx <= 46 && ly >= -6 && ly <= 38;
    const dist = Math.hypot(lx - 20, ly - 16);
    if (inside || dist < 36) {
      targetLX = clamp(lx, 0, 40);
      targetLY = clamp(ly, 0, 32);
      targetReveal = inside ? 1 : clamp(1 - (dist - 16) / 20, 0.35, 1);
      ensureXrayLoop();
    } else if (!focusActive) {
      targetReveal = 0;
    }
  }

  function stepXray(now) {
    rafId = 0;
    if (document.hidden) {
      if (targetReveal > 0 || reveal > 0) rafId = requestAnimationFrame(stepXray);
      return;
    }

    const dt = Math.min(0.1, (now - lastFrame) / 1000);
    lastFrame = now;

    /* Snappy asymmetric timing: deliberate reveal, crisp close */
    const rate = targetReveal > reveal ? 11 : 16;
    reveal += (targetReveal - reveal) * Math.min(1, dt * rate);
    lensX += (targetLX - lensX) * Math.min(1, dt * 18);
    lensY += (targetLY - lensY) * Math.min(1, dt * 18);

    if (reveal < 0.01 && targetReveal === 0) {
      reveal = 0;
      lastTick = -1;
      cat.classList.remove('is-xray');
      xctx.clearRect(0, 0, W, H);
      return;
    }

    const settled = Math.abs(targetReveal - reveal) < 0.002 &&
      Math.abs(targetLX - lensX) < 0.15 &&
      Math.abs(targetLY - lensY) < 0.15;
    if (settled) {
      reveal = targetReveal;
      lensX = targetLX;
      lensY = targetLY;
    }

    const slowTick = Math.floor(now / 420);
    const isHot = fieldState.catField > 0.55;
    if (settled && slowTick === lastTick && isHot === lastHot) {
      rafId = requestAnimationFrame(stepXray);
      return;
    }
    lastTick = slowTick;
    lastHot = isHot;

    cat.classList.add('is-xray');
    const reach = 48 * reveal;

    /* Count flipped tiles so we can skip solidCv completely when fully revealed */
    let flippedCount = 0;
    for (let i = 0; i < TILES.length; i++) {
      const t = TILES[i];
      const on = Math.hypot(t.gx - lensX, t.gy - lensY) + t.jitter < reach;
      t.on = on;
      if (on) flippedCount++;
    }
    const allFlipped = flippedCount === TILES.length;

    if (!allFlipped) {
      sctx.clearRect(0, 0, W, H);
      sctx.save();
      sctx.scale(2, 2);
      sctx.fillStyle = '#161816';
      sctx.fill(catPath);
      sctx.restore();
    }

    xctx.clearRect(0, 0, W, H);
    for (let i = 0; i < TILES.length; i++) {
      const t = TILES[i];
      if (!t.on) continue;
      if (!allFlipped) sctx.clearRect(t.x0, t.y0, t.w, t.h);
      if (!t.ink) continue;

      const flipHash = Math.sin(t.col * 41.3 + t.row * 19.7 + slowTick * 0.73) * 43758.5453;
      const flipFrac = flipHash - Math.floor(flipHash);
      const bit = t.baseBit !== (flipFrac > 0.86) ? '1' : '0';
      xctx.fillStyle = (isHot && flipFrac > 0.78) ? '#d21c1c' : '#161816';
      xctx.fillText(bit, t.gx, t.gy);
    }

    if (!allFlipped) xctx.drawImage(solidCv, 0, 0, W, H);

    rafId = requestAnimationFrame(stepXray);
  }

  fieldState.onPointerMove = (x, y) => {
    setLookToward(x, y);
    updateProximity(x, y);
  };

  function releaseXray() {
    if (!focusActive) targetReveal = 0;
  }
  document.addEventListener('pointerleave', releaseXray);
  addEventListener('blur', releaseXray);

  if (logo && xctx) {
    logo.addEventListener('focusin', () => {
      if (!logo.matches(':focus-visible')) return;
      focusActive = true;
      targetLX = 20;
      targetLY = 16;
      targetReveal = 1;
      ensureXrayLoop();
    });
    logo.addEventListener('focusout', () => {
      focusActive = false;
      targetReveal = 0;
    });
  }

  fieldState.updateCat = now => {
    const idle = pointer.lastMove === 0 || (now - pointer.lastMove > 2200);
    if (!idle || !fieldState.balls.length) return;
    let best = fieldState.balls[0];
    let bestScore = Infinity;
    for (const b of fieldState.balls) {
      const score = Math.hypot(b[0] - rect.cx, b[1] - rect.cy) / (b[2] || 100);
      if (score < bestScore) { bestScore = score; best = b; }
    }
    setLookToward(best[0], best[1]);
  };
}

/* ---- 2. Scroll reveals ---------------------------------------------- */
function initReveals() {
  if (REDUCED || !('IntersectionObserver' in window)) return;
  const targets = [
    ...document.querySelectorAll('[data-reveal]'),
    ...document.querySelectorAll('.content > figure:not([data-lead]), .content > .media-pair')
  ];
  const unique = [...new Set(targets)];
  const below = unique.filter(el => el.getBoundingClientRect().top > innerHeight * 0.96);
  if (!below.length) return;
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -36px 0px' });
  below.forEach(el => { el.classList.add('reveal'); io.observe(el); });
}

/* ---- 3. The ASCII field (metaball backdrop) ------------------------- */
function initField() {
  const cv = document.getElementById('ascii-bg');
  if (!cv || innerWidth < 760) return;
  const ctx = cv.getContext('2d');
  let dpr = devicePixelRatio || 1;
  const CHARS = ' ··0011';
  const CELL = 9;
  const FONT = `${CELL * 0.9}px "IBM Plex Mono", ui-monospace, Menlo, monospace`;
  const VOL = cv.hasAttribute('data-quiet') ? 0.5 : 1;

  function size() {
    dpr = devicePixelRatio || 1;
    cv.width = Math.round(innerWidth * dpr);
    cv.height = Math.round(innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = FONT;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
  }

  /* Optional colour-reveal stages (e.g. About portrait): wherever the ASCII
     metaball field washes over the element, reveal the underlying colour. */
  const reveals = [...document.querySelectorAll('[data-ascii-reveal]')].map(stage => {
    const img = stage.querySelector('img');
    if (!img) return null;
    const overlay = document.createElement('canvas');
    overlay.className = 'portrait-color';
    overlay.setAttribute('aria-hidden', 'true');
    stage.appendChild(overlay);
    const mask = document.createElement('canvas');
    mask.width = 48;
    mask.height = 60;
    const mctx = mask.getContext('2d');
    return {
      stage,
      img,
      overlay,
      octx: overlay.getContext('2d'),
      mask,
      mctx,
      mimg: mctx.createImageData(48, 60),
    };
  }).filter(Boolean);

  function drawReveals(balls, fade) {
    for (const r of reveals) {
      const { stage, img, overlay, octx, mask, mctx, mimg } = r;
      if (!img.complete || !img.naturalWidth) continue;
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0 || rect.bottom < 0 || rect.top > innerHeight) continue;

      const pw = Math.round(rect.width * dpr);
      const ph = Math.round(rect.height * dpr);
      if (overlay.width !== pw || overlay.height !== ph) {
        overlay.width = pw;
        overlay.height = ph;
      }

      const mw = mask.width, mh = mask.height;
      const data = mimg.data;
      let any = false;
      for (let py = 0; py < mh; py++) {
        const vy = rect.top + ((py + 0.5) / mh) * rect.height;
        for (let px = 0; px < mw; px++) {
          const vx = rect.left + ((px + 0.5) / mw) * rect.width;
          let v = 0;
          for (let i = 0; i < balls.length; i++) {
            const b = balls[i];
            const dx = vx - b[0], dy = vy - b[1];
            v += b[3] / (dx * dx + dy * dy + b[4]);
          }
          v = clamp(v * 0.5 - 0.16, 0, 1);
          const a = v > 0 ? Math.min(255, Math.round(Math.pow(clamp(v * 1.75, 0, 1), 0.75) * fade * 255)) : 0;
          if (a > 0) any = true;
          const idx = (py * mw + px) * 4;
          data[idx] = 255;
          data[idx + 1] = 255;
          data[idx + 2] = 255;
          data[idx + 3] = a;
        }
      }

      octx.setTransform(dpr, 0, 0, dpr, 0, 0);
      octx.clearRect(0, 0, rect.width, rect.height);
      if (!any) continue;

      mctx.putImageData(mimg, 0, 0);
      octx.imageSmoothingEnabled = true;
      octx.globalCompositeOperation = 'source-over';
      octx.drawImage(mask, 0, 0, rect.width, rect.height);
      octx.globalCompositeOperation = 'source-in';

      const iw = img.naturalWidth, ih = img.naturalHeight;
      const scale = Math.max(rect.width / iw, rect.height / ih);
      const dw = iw * scale, dh = ih * scale;
      const ox = (rect.width - dw) * 0.52;
      const oy = (rect.height - dh) * 0.24;
      octx.drawImage(img, ox, oy, dw, dh);
      octx.globalCompositeOperation = 'source-over';

      /* Draw matching ASCII glyphs in front of the photo, locked to the
         global CELL grid so characters cross the photo edge seamlessly. */
      octx.font = FONT;
      octx.textBaseline = 'middle';
      octx.textAlign = 'center';
      const startX = Math.floor((rect.left - CELL / 2) / CELL) * CELL + CELL / 2;
      const startY = Math.floor((rect.top - CELL / 2) / CELL) * CELL + CELL / 2;
      for (let vy = startY; vy <= rect.bottom + CELL; vy += CELL) {
        const ly = vy - rect.top;
        for (let vx = startX; vx <= rect.right + CELL; vx += CELL) {
          let v = 0;
          for (let i = 0; i < balls.length; i++) {
            const b = balls[i];
            const dx = vx - b[0], dy = vy - b[1];
            v += b[3] / (dx * dx + dy * dy + b[4]);
          }
          v = clamp(v * 0.5 - 0.2, 0, 1);
          const idx = Math.min(CHARS.length - 1, (v * CHARS.length) | 0);
          if (idx === 0) continue;
          octx.fillStyle = v > 0.78
            ? `rgba(210, 28, 28, ${(0.28 + v * 0.42) * fade})`
            : `rgba(255, 255, 255, ${(0.12 + v * 0.26) * fade})`;
          octx.fillText(CHARS[idx], vx - rect.left, ly);
        }
      }
    }
  }

  let mouseWeight = 0;
  function makeBall(x, y, r) {
    const r2 = r * r;
    return [x, y, r, r2, r2 * 0.3];
  }

  function draw(t, dt, fade = 1) {
    const w = innerWidth, h = innerHeight;
    ctx.clearRect(0, 0, w, h);
    const balls = [
      makeBall(w * (0.5 + 0.38 * Math.sin(t * 0.21)), h * (0.45 + 0.32 * Math.cos(t * 0.16)), 150),
      makeBall(w * (0.5 + 0.33 * Math.cos(t * 0.13 + 2.4)), h * (0.5 + 0.34 * Math.sin(t * 0.19 + 0.8)), 120),
    ];
    let nearest = Infinity;
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      nearest = Math.min(nearest, Math.hypot(pointer.x - b[0], pointer.y - b[1]) / b[2]);
    }
    const engaged = clamp(2.2 - nearest, 0, 1);
    mouseWeight += (engaged - mouseWeight) * Math.min(1, dt * 5);
    if (mouseWeight > 0.02) balls.push(makeBall(pointer.x, pointer.y, 90 * mouseWeight));

    fieldState.balls = balls;
    fieldState.mouseWeight = mouseWeight;

    const cc = fieldState.catCenter;
    if (cc) {
      let cvCat = 0;
      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];
        const dx = cc.cx - b[0], dy = cc.cy - b[1];
        cvCat += b[3] / (dx * dx + dy * dy + b[4]);
      }
      fieldState.catField = clamp(cvCat * 0.5 - 0.16, 0, 1) * fade;
    }

    const nBalls = balls.length;
    for (let y = CELL / 2; y < h; y += CELL) {
      for (let x = CELL / 2; x < w; x += CELL) {
        let v = 0;
        for (let i = 0; i < nBalls; i++) {
          const b = balls[i];
          const dx = x - b[0], dy = y - b[1];
          v += b[3] / (dx * dx + dy * dy + b[4]);
        }
        v = clamp(v * 0.5 - 0.2, 0, 1);
        const idx = Math.min(CHARS.length - 1, (v * CHARS.length) | 0);
        if (idx === 0) continue;
        ctx.fillStyle = v > 0.78
          ? `rgba(210, 28, 28, ${(0.10 + v * 0.26) * VOL})`
          : `rgba(22, 24, 22, ${(0.035 + v * 0.075) * VOL})`;
        ctx.fillText(CHARS[idx], x, y);
      }
    }

    if (reveals.length) drawReveals(balls, fade);
  }

  size();
  addEventListener('resize', () => { size(); if (REDUCED) draw(2.5, 0, 1); }, { passive: true });
  if (REDUCED) { draw(2.5, 0, 1); return; }

  const t0 = performance.now();
  let last = t0;
  let lastOpacity = '';
  (function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (document.hidden) return;
    const fade = clamp(1 - scrollY / (innerHeight * 0.85), 0, 1);
    const op = fade.toFixed(2);
    if (op !== lastOpacity) {
      cv.style.opacity = op;
      lastOpacity = op;
    }
    if (fade > 0) {
      draw((now - t0) / 1000, dt, fade);
      if (fieldState.updateCat) fieldState.updateCat(now);
    } else {
      fieldState.catField = 0;
      fieldState.mouseWeight = 0;
    }
  })(t0);
}

/* ---- 4. Card still -> video loop crossfade -------------------------- */
function initCardLoops() {
  if (REDUCED) return;
  const mediaEls = document.querySelectorAll('.card-media.has-loop');
  if (!mediaEls.length) return;

  const state = new WeakMap();
  function getState(box) {
    let s = state.get(box);
    if (!s) {
      s = { want: false, raf: 0, bar: box.querySelector('.card-loop-progress') };
      state.set(box, s);
    }
    return s;
  }

  function tickProgress(box, vid, s) {
    s.raf = 0;
    if (!s.want || vid.paused || document.hidden) return;
    if (s.bar && vid.duration > 0) {
      const p = clamp(vid.currentTime / vid.duration, 0, 1);
      s.bar.style.transform = `scaleX(${p.toFixed(4)})`;
    }
    s.raf = requestAnimationFrame(() => tickProgress(box, vid, s));
  }

  function revealWhenReady(box, vid, s) {
    if (!s.want || vid.paused) return;
    const show = () => {
      if (!s.want || vid.paused) return;
      box.classList.add('is-playing');
      if (!s.raf && s.bar) s.raf = requestAnimationFrame(() => tickProgress(box, vid, s));
    };
    if (typeof vid.requestVideoFrameCallback === 'function') {
      vid.requestVideoFrameCallback(show);
    } else if (vid.readyState >= 2) {
      show();
    } else {
      vid.addEventListener('loadeddata', show, { once: true });
    }
  }

  function loadAndPlay(box, vid) {
    const s = getState(box);
    s.want = true;
    if (!vid.src && vid.dataset.src) {
      vid.src = vid.dataset.src;
    }
    const p = vid.play();
    if (p && typeof p.then === 'function') {
      p.then(() => revealWhenReady(box, vid, s)).catch(() => {});
    } else {
      revealWhenReady(box, vid, s);
    }
  }

  function stopAndHide(box, vid) {
    const s = getState(box);
    s.want = false;
    if (s.raf) {
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    }
    box.classList.remove('is-playing');
    vid.pause();
  }

  if (COARSE && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        const vid = e.target.querySelector('video.card-loop');
        if (!vid) continue;
        if (e.isIntersecting) loadAndPlay(e.target, vid);
        else stopAndHide(e.target, vid);
      }
    }, { threshold: 0.6 });
    mediaEls.forEach(box => io.observe(box));
    return;
  }

  mediaEls.forEach(box => {
    const card = box.closest('.project-card-link') || box;
    const vid = box.querySelector('video.card-loop');
    if (!vid) return;
    card.addEventListener('pointerenter', () => loadAndPlay(box, vid));
    card.addEventListener('pointerleave', () => stopAndHide(box, vid));
    card.addEventListener('focusin', () => loadAndPlay(box, vid));
    card.addEventListener('focusout', () => stopAndHide(box, vid));
  });
}

/* ---- 5. Case-study inline video pause/play controls ----------------- */
function initMediaControls() {
  document.querySelectorAll('.video-frame').forEach(frame => {
    const vid = frame.querySelector('video.inline-loop');
    const btn = frame.querySelector('.loop-toggle');
    if (!vid || !btn) return;

    function sync() {
      const paused = vid.paused;
      btn.textContent = paused ? 'play' : 'pause';
      btn.setAttribute('aria-pressed', String(paused));
      btn.setAttribute('aria-label', paused ? 'Play video loop' : 'Pause video loop');
    }

    if (REDUCED) {
      vid.removeAttribute('autoplay');
      vid.pause();
    }
    sync();

    btn.addEventListener('click', () => {
      if (vid.paused) vid.play().then(sync).catch(sync);
      else { vid.pause(); sync(); }
    });
    vid.addEventListener('play', sync);
    vid.addEventListener('pause', sync);
  });
}

/* ---- 6. Case-study plate lightbox ----------------------------------- */
function initLightbox() {
  const dlg = document.querySelector('dialog.plate-viewer');
  const imgs = [...document.querySelectorAll('img[data-lightbox]')];
  if (!dlg || !imgs.length || typeof dlg.showModal !== 'function') return;

  const pvImg = dlg.querySelector('.pv-img');
  const pvCap = dlg.querySelector('.pv-caption');
  const pvCount = dlg.querySelector('.pv-count');
  const btnPrev = dlg.querySelector('.pv-prev');
  const btnNext = dlg.querySelector('.pv-next');
  const btnClose = dlg.querySelector('.pv-close');

  const pad = n => String(n).padStart(2, '0');
  let idx = 0;
  let opener = null;
  let closeTimer = 0;

  function render(i) {
    idx = (i + imgs.length) % imgs.length;
    const el = imgs[idx];
    pvImg.src = el.dataset.full || el.currentSrc || el.src;
    pvImg.alt = el.alt || '';
    const cap = el.dataset.caption || el.alt || '';
    pvCap.textContent = cap;
    pvCap.hidden = !cap;
    const multi = imgs.length > 1;
    pvCount.textContent = multi ? `${pad(idx + 1)} / ${pad(imgs.length)}` : '';
    btnPrev.hidden = !multi;
    btnNext.hidden = !multi;
  }

  function open(i, trigger) {
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = 0; }
    opener = trigger || document.activeElement;
    render(i);
    if (!dlg.open) dlg.showModal();
    requestAnimationFrame(() => dlg.classList.add('is-open'));
    btnClose.focus({ preventScroll: true });
  }

  function close() {
    if (!dlg.open) return;
    dlg.classList.remove('is-open');
    const finish = () => {
      closeTimer = 0;
      if (dlg.open) dlg.close();
      if (opener && typeof opener.focus === 'function') opener.focus({ preventScroll: true });
    };
    if (REDUCED) finish();
    else closeTimer = setTimeout(finish, 160);
  }

  imgs.forEach((img, i) => {
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', `Inspect image${img.alt ? ': ' + img.alt : ''}`);
    img.addEventListener('click', () => open(i, img));
    img.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open(i, img);
      }
    });
  });

  btnPrev.addEventListener('click', () => render(idx - 1));
  btnNext.addEventListener('click', () => render(idx + 1));
  btnClose.addEventListener('click', close);

  dlg.addEventListener('cancel', e => {
    e.preventDefault();
    close();
  });

  dlg.addEventListener('click', e => {
    if (e.target === dlg || e.target.classList.contains('pv-shell') || e.target.classList.contains('pv-figure')) {
      close();
    }
  });

  dlg.addEventListener('keydown', e => {
    if (imgs.length <= 1) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); render(idx - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); render(idx + 1); }
  });
}

initCat();
initReveals();
initField();
initCardLoops();
initMediaControls();
initLightbox();

})();
