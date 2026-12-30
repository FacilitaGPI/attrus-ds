/**
 * AssistantMark engine (L-473) — the assistant's avatar: a circular field of dots
 * in horizontal rows. Each state draws a figure out of the field's own dots —
 * three crossing ribbons of a wave at rest, a microphone while listening, three
 * dots while working, a check or a "!" when an answer lands or fails — revealed
 * by a pulse that leaves the centre.
 *
 * Plain ES module, no React and no dependency, so the React wrapper and a
 * non-React consumer (a LiveView hook, a static page) share it:
 * `@attrus-ds/core/react/AssistantMark/assistant-mark-engine.js`.
 *
 * Canvas 2D: one shared requestAnimationFrame loop for every mark on the page,
 * marks off-screen skip their frame, and one-shot states (done, error) and the
 * static one (disabled) leave the loop once they settle. Under reduced motion
 * every state is a still pose and nothing is scheduled.
 *
 * Colours are DS tokens, read from the element's `--assistant-mark-*` custom
 * properties (assistant-mark.css). Call `refreshAssistantMarkColors` when the
 * theme flips (`mountAssistantMark` does it for you).
 *
 * Ported from the App V3 (src/components/ai-assistant/mark/markEngine.ts), the
 * official prototype (_Docs/agentic-ui-benchmark/avatar/prototipos/06-campo-circular.html,
 * decision of 2026-12-28) and the resting wave of 2026-12-29 (07-onda-ociosa.html,
 * variation D). Figma: "Home & ferramentas", Ready for dev, AI07 (4114:266).
 */

const TAU = Math.PI * 2;

export const ASSISTANT_MARK_STATES = ['idle', 'listening', 'working', 'streaming', 'done', 'error', 'disabled'];
export const ASSISTANT_MARK_SIZES = [16, 24, 40, 64];

const ANIMATED = { idle: true, listening: true, working: true, streaming: true, done: true, error: true };
/** Loop length per state, ms. */
const LOOP = { idle: 2400, listening: 1000, working: 800, streaming: 900 };
/** --duration-slow: blend between the previous state and the new one. */
const TRANS = 320;
/** One-shot states: time until the glyph settles. */
const ONESHOT = { done: 720, error: 720 };
/** Still pose per state under reduced motion. */
const FROZEN_T = { idle: 700, working: 800 * 0.42, streaming: 450 };

/** Custom property that carries each state's colour (assistant-mark.css). */
const COLOR_VAR = {
  idle: '--assistant-mark-color',
  listening: '--assistant-mark-color',
  working: '--assistant-mark-color',
  streaming: '--assistant-mark-color-streaming',
  done: '--assistant-mark-color-done',
  error: '--assistant-mark-color-error',
  disabled: '--assistant-mark-color-disabled',
};

const clamp01 = (v) => Math.max(0, Math.min(1, v));
/** Ease-out exponential: leaves the centre hard and brakes at the edge. */
const expoOut = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp01(u)));
const isState = (s) => ASSISTANT_MARK_STATES.indexOf(s) !== -1;

/* --------------------------- intensity per state -------------------------- */

/**
 * A pulse from the centre to the edge that lifts a figure's dots (m = the
 * figure's coverage of the dot, 0..1). The figure always shows at `base` and
 * goes to `peak` as the crest passes, then eases back before the next pulse.
 */
function pulseFigure(r, tc, P, m, base, peak, ringAmp, fieldBase) {
  const D = P * 0.9;
  const ph = tc % P;
  const u = ph / D;
  const front = expoOut(u) * 1.15;
  const ring = u <= 1 && front < 1.14 ? Math.exp(-(((r - front) / 0.15) ** 2)) : 0;
  const lit = clamp01((front - r) / 0.12 + 0.5);
  const fq = clamp01((ph / P - 0.45) / 0.5);
  const status = lit * (1 - fq * fq * (3 - 2 * fq));
  const field = fieldBase + ringAmp * ring;
  return Math.max(field * (1 - 0.5 * m), m * (base + (peak - base) * status));
}

/** A glyph revealed by a single pulse from the centre (~0.5 s). */
function glyphReveal(r, tc, m, reduced) {
  if (reduced) return Math.max(0.28 * (1 - 0.5 * m), m);
  const u = Math.min(1, tc / 520);
  const front = expoOut(u) * 1.15;
  const ring = u < 1 ? Math.exp(-(((r - front) / 0.15) ** 2)) : 0;
  const lit = clamp01((front - r) / 0.12 + 0.5);
  return Math.max((0.28 + 0.3 * ring) * (1 - 0.5 * m * lit), m * lit);
}

/**
 * The resting wave: three thin ribbons whose height sits in the middle (a
 * Gaussian) and falls to a near-flat line at the tips; each has its own
 * wavelength, speed and breathing, and one runs the other way, so they keep
 * crossing. One wavelength takes LOOP.idle ms at speed 1.
 */
const RIBBONS = [
  // weight, wavenumber, speed, phase, breathing rate
  [1.0, 1.7 * Math.PI, 1.0, 0.0, 0.37],
  [0.8, 1.3 * Math.PI, -0.75, 2.1, 0.29],
  [0.6, 2.1 * Math.PI, 1.35, 4.2, 0.45],
];
function restingWave(d, t) {
  const ph = (TAU * t) / LOOP.idle;
  const env = Math.exp(-((d.x / 0.8) ** 4));
  let core = 0;
  let glow = 0;
  for (const [wgt, k, sp, f0, br] of RIBBONS) {
    const amp = 0.58 * (0.55 + 0.45 * Math.sin(ph * br + f0));
    const yAt = (xx) => amp * Math.exp(-((xx / 0.5) ** 2)) * Math.sin(k * xx - ph * sp + f0);
    const yc = yAt(d.x);
    const slope = (yAt(d.x + 0.01) - yAt(d.x - 0.01)) / 0.02;
    const dist = Math.abs(d.y - yc) / Math.sqrt(1 + slope * slope);
    const w = Math.max(d.cell * 0.5, 0.06 * env);
    core = Math.max(core, wgt * clamp01((w - dist) / d.cell + 0.5) * Math.min(1, env * 2.2));
    glow += wgt * 0.12 * env * Math.exp(-((dist / (0.04 + 0.06 * env)) ** 2));
  }
  const haze = 0.1 * env * Math.exp(-((d.y / (0.04 + 0.1 * env)) ** 2));
  return 0.12 + 0.88 * Math.min(1, core + glow + haze);
}

const F = {
  idle: (d, t) => restingWave(d, t),
  disabled: () => 0.5,
  listening: (d, _t, tc, rm) =>
    rm ? Math.max(0.28, d.inMic * 0.65) : pulseFigure(d.r, tc, LOOP.listening, d.inMic, 0.65, 1, 0.3, 0.28),
  // Three dots side by side, each stretching vertically in turn, left to right.
  working: (d, t) => {
    const p = (t % LOOP.working) / LOOP.working;
    const w = 0.15;
    let cover = 0;
    for (let i = 0; i < 3; i++) {
      const u = (p - i * 0.16) / 0.52;
      const u2 = u < 0 ? u + 1 / 0.52 : u;
      const st = u2 >= 0 && u2 <= 1 ? Math.sin(Math.PI * u2) ** 2 : 0;
      const h = 0.36 * st;
      const cx = (i - 1) * 0.44;
      const dy = Math.max(0, Math.abs(d.y) - h);
      const dist = Math.hypot(d.x - cx, dy);
      cover = Math.max(cover, clamp01((w - dist) / d.cell + 0.5));
    }
    return 0.12 + 0.88 * cover;
  },
  // A radial wave leaving the centre.
  streaming: (d, t) => {
    const ph = t / LOOP.streaming - d.r * 1.1;
    return 0.5 + 0.5 * (0.5 + 0.5 * Math.cos(TAU * ph)) ** 3;
  },
  done: (d, _t, tc, rm) => glyphReveal(d.r, tc, d.inCheck, rm),
  error: (d, _t, tc, rm) => glyphReveal(d.r, tc, d.inBang, rm),
};

/* --------------------------------- build --------------------------------- */

function buildMark(inst) {
  const s = inst.size;
  const dpr = Math.max(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
  inst.cv.width = Math.round(s * dpr);
  inst.cv.height = Math.round(s * dpr);
  inst.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Horizontal rows; cells per side 7 (16px) · 9 (24px) · 15 (40px) · 21 (64px).
  // An edge dot shrinks by the share of its cell inside the circle, so the
  // silhouette reads round.
  const n = s <= 16 ? 7 : s <= 24 ? 9 : s <= 40 ? 15 : 21;
  const step = s / n;
  const cell = 2 / n;
  const dots = [];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * 2 - 1;
      const y = ((j + 0.5) / n) * 2 - 1;
      const r = Math.hypot(x, y);
      const cover = clamp01((1 - r) / cell + 0.5);
      if (cover < 0.2) continue;
      dots.push({ px: (i + 0.5) * step, py: (j + 0.5) * step, x, y, r: Math.min(1, r), edge: Math.sqrt(cover), cell, inMic: 0, inCheck: 0, inBang: 0 });
    }

  // Figure coverage: rasterise the figure on an 8× canvas, measure each cell.
  const N = n * 8;
  const c = N / n;
  const mask = (paint) => {
    const oc = document.createElement('canvas');
    oc.width = oc.height = N;
    const ox = oc.getContext('2d');
    if (!ox) return dots.map(() => 0);
    ox.fillStyle = ox.strokeStyle = '#fff';
    paint(ox);
    const img = ox.getImageData(0, 0, N, N).data;
    return dots.map((d) => {
      const ci = Math.round(d.px / step - 0.5);
      const cj = Math.round(d.py / step - 0.5);
      let sum = 0;
      for (let yy = cj * c; yy < (cj + 1) * c; yy++)
        for (let xx = ci * c; xx < (ci + 1) * c; xx++) sum += img[(yy * N + xx) * 4 + 3];
      return clamp01((sum / (c * c * 255) - 0.05) / 0.3);
    });
  };
  const mMic = mask((ox) => {
    const k = (0.52 * N) / 20;
    ox.setTransform(k, 0, 0, k, N / 2 - 12 * k, N / 2 - 12.2 * k);
    ox.beginPath();
    if (ox.roundRect) ox.roundRect(8.4, 1.6, 7.2, 11.6, 3.6);
    else ox.rect(8.4, 1.6, 7.2, 11.6);
    ox.fill();
    ox.lineWidth = 2;
    ox.lineCap = 'round';
    ox.lineJoin = 'round';
    ox.stroke(new Path2D('M4.8 9.6v1a7.2 7.2 0 0 0 14.4 0v-1'));
    ox.stroke(new Path2D('M12 18v3.6'));
    ox.stroke(new Path2D('M8.4 21.8h7.2'));
  });
  const glyph = (drawGlyph) =>
    mask((ox) => {
      const k = (0.5 * N) / 20;
      ox.setTransform(k, 0, 0, k, N / 2 - 12 * k, N / 2 - 12 * k);
      ox.lineWidth = 3.4;
      ox.lineCap = 'round';
      ox.lineJoin = 'round';
      drawGlyph(ox);
    });
  const mCheck = glyph((ox) => ox.stroke(new Path2D('M5 12.5l4.6 4.6L19 7.4')));
  const mBang = glyph((ox) => {
    ox.stroke(new Path2D('M12 3.8v8.6'));
    ox.beginPath();
    ox.arc(12, 19.6, 2, 0, TAU);
    ox.fill();
  });
  dots.forEach((d, i) => {
    d.inMic = mMic[i];
    d.inCheck = mCheck[i];
    d.inBang = mBang[i];
  });
  inst.dots = dots;
  inst.maxR = step * (s <= 24 ? 0.46 : 0.42);
  inst.minR = Math.max(0.45, step * 0.2);
}

/** Resolve each state's colour from the element's custom properties. */
function readColors(inst) {
  const cs = getComputedStyle(inst.el);
  // A canvas normalises any CSS colour (hex, rgb, color-mix…) to #rrggbb/rgba.
  const probe = document.createElement('canvas').getContext('2d');
  const rgb = {};
  for (const k of ASSISTANT_MARK_STATES) {
    const raw = cs.getPropertyValue(COLOR_VAR[k]).trim() || '#3f6def';
    let v = raw;
    if (probe) {
      probe.fillStyle = '#000';
      probe.fillStyle = raw;
      v = String(probe.fillStyle);
    }
    rgb[k] = v.charAt(0) === '#'
      ? [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16))
      : (v.match(/[\d.]+/g) || [63, 109, 239]).slice(0, 3).map(Number);
  }
  inst.rgb = rgb;
}

/* ---------------------------------- draw ---------------------------------- */

function draw(inst, now) {
  if (!inst.ctx) return;
  if (!inst.rgb) readColors(inst);
  const { ctx, size, dots, reduced: rm } = inst;
  const st = inst.state;
  const prev = inst.prev;
  const t = rm ? (FROZEN_T[st] ?? 0) : now - inst.t0;
  const mix = rm ? 1 : Math.min(1, (now - inst.tChange) / TRANS);
  const m = mix * mix * (3 - 2 * mix);
  const c1 = inst.rgb[st];
  const c0 = inst.rgb[prev] || c1;
  const col = c0.map((v, i) => Math.round(v + (c1[i] - v) * m));
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = `rgb(${col.join(',')})`;
  // A light pop when an answer lands. Error does not shake.
  let scale = 1;
  if (!rm && st === 'done') {
    const k = Math.min(1, (now - inst.tChange) / ONESHOT.done);
    scale = 0.85 + 0.15 * (1 - (1 - k) ** 3) + 0.06 * Math.sin(Math.PI * k);
  }
  const cx = size / 2;
  const tc = rm ? 620 : now - inst.tChange;
  for (const d of dots) {
    let v = F[st](d, t, tc, rm);
    if (m < 1) v = F[prev](d, now - inst.t0, 1e9, rm) * (1 - m) + v * m;
    const rad = (inst.minR + (inst.maxR - inst.minR) * v) * d.edge;
    ctx.globalAlpha = 0.35 + 0.65 * v;
    ctx.beginPath();
    ctx.arc(cx + (d.px - cx) * scale, cx + (d.py - cx) * scale, rad, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/* ------------------------------ shared loop ------------------------------- */

const live = new Set();
let raf = 0;

function tick(now) {
  raf = 0;
  for (const inst of live) {
    if (!inst.visible) continue;
    draw(inst, now);
    const one = ONESHOT[inst.state];
    if (one && now - inst.tChange > Math.max(one, TRANS)) live.delete(inst);
    else if (!ANIMATED[inst.state] && now - inst.tChange > TRANS) live.delete(inst);
  }
  if (live.size) raf = requestAnimationFrame(tick);
}

function schedule() {
  if (!raf && live.size && typeof requestAnimationFrame === 'function') raf = requestAnimationFrame(tick);
}

let io = null;
const byEl = new WeakMap();
function observer() {
  if (!io && typeof IntersectionObserver === 'function')
    io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const inst = byEl.get(e.target);
        if (!inst) continue;
        inst.visible = e.isIntersecting;
        if (e.isIntersecting) {
          draw(inst, performance.now());
          schedule();
        }
      }
    });
  return io;
}

/* --------------------------------- public --------------------------------- */

/** Snap any number to the nearest published size (16 · 24 · 40 · 64). */
export function assistantMarkSize(size) {
  const s = Number(size) || 40;
  return ASSISTANT_MARK_SIZES.reduce((a, b) => (Math.abs(b - s) < Math.abs(a - s) ? b : a));
}

export function createAssistantMark(el, cv, { size = 40, state = 'idle', reduced = false } = {}) {
  const now = performance.now();
  const inst = {
    el,
    cv,
    ctx: cv.getContext ? cv.getContext('2d') : null,
    size: assistantMarkSize(size),
    state: isState(state) ? state : 'idle',
    prev: isState(state) ? state : 'idle',
    t0: now,
    tChange: now - TRANS,
    visible: true,
    reduced: !!reduced,
    dots: [],
    minR: 0,
    maxR: 0,
    rgb: null,
  };
  inst.prev = inst.state;
  // No 2D context (jsdom, a blocked canvas): keep the element, draw nothing.
  if (!inst.ctx) return inst;
  buildMark(inst);
  readColors(inst);
  draw(inst, now);
  byEl.set(el, inst);
  const o = observer();
  if (o) o.observe(el);
  if (!inst.reduced && ANIMATED[inst.state]) {
    live.add(inst);
    schedule();
  }
  return inst;
}

export function setAssistantMarkState(inst, state) {
  if (!isState(state) || inst.state === state) return;
  inst.prev = inst.state;
  inst.state = state;
  inst.tChange = performance.now();
  if (!inst.ctx) return;
  if (inst.reduced) {
    draw(inst, inst.tChange);
    return;
  }
  live.add(inst);
  schedule();
}

export function setAssistantMarkReduced(inst, reduced) {
  inst.reduced = !!reduced;
  if (!inst.ctx) return;
  if (inst.reduced) live.delete(inst);
  else if (ANIMATED[inst.state]) {
    live.add(inst);
    schedule();
  }
  draw(inst, performance.now());
}

/** Theme changed: colours come from tokens, so read them again and repaint. */
export function refreshAssistantMarkColors(inst) {
  if (!inst.ctx) return;
  readColors(inst);
  draw(inst, performance.now());
}

export function destroyAssistantMark(inst) {
  live.delete(inst);
  if (io) io.unobserve(inst.el);
  byEl.delete(inst.el);
}

/**
 * For non-React consumers: mount on a `.assistant-mark` element that holds a
 * `<canvas>`. Reads `data-state` and `data-size`, follows
 * `prefers-reduced-motion` and `<html data-theme>`, and returns a controller.
 */
export function mountAssistantMark(el, opts = {}) {
  let cv = el.querySelector('canvas');
  if (!cv) {
    cv = document.createElement('canvas');
    el.appendChild(cv);
  }
  const mq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  const size = assistantMarkSize(opts.size ?? el.getAttribute('data-size') ?? 40);
  el.style.setProperty('--assistant-mark-size', size + 'px');
  const inst = createAssistantMark(el, cv, {
    size,
    state: opts.state ?? el.getAttribute('data-state') ?? 'idle',
    reduced: mq ? mq.matches : false,
  });
  el.setAttribute('data-state', inst.state);
  el.setAttribute('aria-hidden', 'true');
  const onMotion = (e) => setAssistantMarkReduced(inst, e.matches);
  if (mq && mq.addEventListener) mq.addEventListener('change', onMotion);
  const mo = typeof MutationObserver === 'function' ? new MutationObserver(() => refreshAssistantMarkColors(inst)) : null;
  if (mo) mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-product'] });
  return {
    setState(state) {
      setAssistantMarkState(inst, state);
      el.setAttribute('data-state', inst.state);
    },
    destroy() {
      if (mq && mq.removeEventListener) mq.removeEventListener('change', onMotion);
      if (mo) mo.disconnect();
      destroyAssistantMark(inst);
    },
  };
}
