import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';

const TAU = Math.PI * 2;
const { sin, cos } = Math;
const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));

// The center, the folds and the trailing threads share a target, but carry
// different amounts of inertia. Use elapsed time so a fast screen doesn't
// make the fabric feel lighter.
function follow(point, target, dt, lag) {
  const k = 1 - Math.exp(-dt / lag);
  point.x += (target.x - point.x) * k;
  point.y += (target.y - point.y) * k;
}

function createDrawing(ctx, label) {
  let w, h, unit, steps, strands, spine, pigment;
  let seed = 77171;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sparks = Array.from({ length: 740 }, () => [random() * TAU, random(), random(), random()]);

  function resize(width, height) {
    if (!width || !height || (width === w && height === h)) return;
    w = width;
    h = height;
    unit = Math.min(w, h);
    const small = unit < 560;
    steps = small ? 116 : 156;
    strands = small ? 88 : 124;
    spine = Array.from({ length: steps }, (_, i) => ({ a: (TAU * i) / steps }));
    // Cap backing pixels, not CSS size. The button and lettering stay native.
    const dpr = Math.min(devicePixelRatio || 1, 1.8, Math.sqrt(1750000 / (w * h)));
    ctx.canvas.width = Math.round(w * dpr);
    ctx.canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pigment = ctx.createLinearGradient(-unit * 0.32, -unit * 0.26, unit * 0.35, unit * 0.31);
    ['#ff4818', '#ffaf69', '#f5400f', '#ff743a', '#ffd09b'].forEach((c, i) =>
      pigment.addColorStop(i / 4, c),
    );
  }

  function draw(time, aim, drag, { press, open }) {
    const x = aim.x,
      y = aim.y;
    const dx = x - drag.x,
      dy = y - drag.y;
    const speed = Math.min(1, Math.hypot(dx, dy) * 2.5);
    const tall = w < h;
    const tx = Math.min(w * (tall ? 0.085 : 0.16), unit * 0.31) * (x + dx * 0.2);
    const ty = Math.min(h * (tall ? 0.106 : 0.084), unit * 0.25) * (y + dy * 0.16);
    label.current?.style.setProperty('transform', 'translate3d(' + tx + 'px,' + ty + 'px,0)');
    const cx = w / 2 + tx,
      cy = h / 2 + ty;
    const reach = Math.hypot(w / 2 + Math.abs(tx), h / 2 + Math.abs(ty));
    const unfold = smooth(time / 0.82);
    const t = time * 0.48 + 0.73 * press + 1.32 * open;
    const rotation =
      -0.27 +
      0.16 * sin(t) +
      x * 0.52 -
      y * 0.21 +
      dx * 0.36 -
      0.38 * (1 - unfold) -
      press * 0.24 +
      open * 0.86;
    const r = unit * (tall ? 0.283 : 0.254) * (0.86 + 0.14 * unfold - 0.14 * press);
    const aperture = (reach + 4) * smooth(open);
    const catchUp = smooth((open - 0.025) / 0.32);
    const spread = 1 - catchUp * 0.32;
    const px = (w * x) / 2 - tx,
      py = (h * y) / 2 - ty;
    const distance = Math.hypot(px, py);
    const pullStrength = smooth((distance / r - 0.48) / 0.68) * (1 - catchUp);
    // An opaque fill replaces the last frame, including its transparent center.
    ctx.fillStyle = '#0c0b0a';
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(cx, cy);

    // Compute the fabric's cross-section once per angle. On release, its
    // inner seam becomes the actual edge of the hole into the homepage.
    for (const v of spine) {
      const a = v.a,
        angle = a + rotation;
      const ca = cos(angle),
        sa = sin(angle);
      const pull = ca * x + sa * y;
      const wake = ca * dx + sa * dy;
      // Tuck the nearest folds together under the pointer. Outside the
      // drawing, lift a narrow bundle out of the edge like pulled threads.
      const near = Math.max(0, (ca * px + sa * py) / (distance || 1));
      const pinch = near ** 12 * pullStrength;
      const gather = 1 - 0.72 * pinch;
      const fold = 3 * a - 0.65 * t;
      const ridge = 2 * a + 0.72 * t + 1.13 * x - 0.7 * y;
      const wave = 0.12 * cos(fold + 0.66) + 0.07 * sin(4 * a + 0.52 * t) + 0.05 * sin(a + t);
      const rim = aperture * (1 + (1 - open) * (wave * 1.34 + pull * 0.085));
      const stretch = (tall ? 0.05 : 0.14) * ca * ca + 0.11 * pull + 0.18 * wake;
      v.x = ca;
      v.y = sa;
      v.rim = rim;
      v.base =
        r * (1 + wave + stretch) * (1 - catchUp) + (rim + r * (0.46 + wave * 0.45)) * catchUp;
      const gap = Math.min(r * 0.96, distance - v.base);
      v.base += pinch * gap * 0.57;
      v.width = r * gather * spread * (0.45 * cos(ridge) + 0.105 * sin(fold - 1 + y) + 0.1 * wake);
      v.curl =
        r * gather * spread * (0.24 * sin(3 * a + 0.51 * t + y) + 0.12 * cos(a - t) + 0.15 * dy);
      v.fold = r * gather * spread * (0.2 * sin(2 * a - t) + 0.1 * cos(5 * a + 0.71 * t));
      v.twist = r * 0.072 * cos(fold + 1.51 * t);
      v.tip = 0.44 * pinch * gap + r * 0.24 * wake * (1 - catchUp);
    }

    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = pigment;
    const floor = Math.max(47, r * 0.45) * (1 - catchUp);
    for (let i = 0; i < strands; i++) {
      const u = (i / (strands - 1)) * 2 - 1;
      const p = u * u;
      const stray = i % 11 === 0;
      const f = u + (stray ? 0.058 * cos(i * 32) : 0.003 * sin(i * 16.5));
      const g = sin(f * 3.1 + t * 0.24) * 0.76;
      const lift = p * p * (stray ? 1.4 : 1);
      ctx.beginPath();
      for (let j = 0; j < steps; j++) {
        const v = spine[j];
        const bend = f * v.curl + p * v.twist;
        const radius = v.base + f * v.width + (p - 0.27) * v.fold + g * v.twist + lift * v.tip;
        const gap = Math.max(0, floor - radius);
        const d = radius + (gap * gap) / (gap + 0.07 * r);
        ctx.lineTo(d * v.x - bend * v.y, d * v.y + bend * v.x);
      }
      ctx.closePath();
      ctx.lineWidth = (stray ? 0.42 : i % 7 ? 0.73 : 1.07) * (unit < 500 ? 0.77 : 1);
      ctx.globalAlpha =
        (0.59 + 0.1 * sin(i * 0.36) + 0.07 * sin(i * 2.5)) *
        (1 - 0.39 * p) *
        (1 + press * 0.15 + speed * 0.19);
      ctx.stroke();
    }

    // Flecks sit at different depths, drifting farther on a fast sweep.
    ctx.fillStyle = '#ff9756';
    for (const [a, depth, phase, brightness] of sparks) {
      const angle = a + 0.13 * sin(t + phase * 4) + rotation * (0.5 + depth);
      const dist = r * (0.98 + 0.19 * sin(3 * a - t) + depth ** 2 * 1.64) + aperture * (1 + depth);
      ctx.globalAlpha = (0.12 + 0.83 * brightness) * (1 - depth * 0.81);
      const size = 0.46 + phase * (0.94 + 0.6 * speed);
      ctx.fillRect(
        cos(angle) * dist + dx * r * depth,
        sin(angle) * dist + dy * r * depth,
        size,
        size,
      );
    }
    if (aperture > 0) {
      ctx.globalAlpha = 1;
      ctx.beginPath();
      for (const v of spine) ctx.lineTo(v.x * v.rim, v.y * v.rim);
      ctx.closePath();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fill();
    }
    ctx.restore();
  }
  return { resize, draw };
}

export default function GateField({ motion, label, still }) {
  const canvas = useRef(null);
  // Keep the exact frame through Pause / Play, including the folds' momentum.
  const pose = useRef({
    time: still ? 1 : 0,
    target: { x: 0, y: 0 },
    aim: { x: 0, y: 0 },
    drag: { x: 0, y: 0 },
  });
  useLayoutEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    const drawing = createDrawing(ctx, label);
    const { target, aim, drag } = pose.current;
    const render = () => drawing.draw(pose.current.time, aim, drag, motion.current);
    const resize = () => {
      if (el.clientWidth && el.clientHeight) {
        drawing.resize(el.clientWidth, el.clientHeight);
        render();
      }
    };
    const tick = (_, ms) => {
      if (document.hidden) return;
      const dt = Math.min(ms, 50);
      pose.current.time += dt / 1000;
      follow(aim, target, dt, 86);
      follow(drag, aim, dt, 185);
      render();
    };
    function point(e) {
      if (!e.isPrimary || motion.current.leaving) return;
      target.x = (2 * e.clientX) / window.innerWidth - 1;
      target.y = (2 * e.clientY) / window.innerHeight - 1;
    }
    function reset() {
      if (!motion.current.leaving) target.x = target.y = 0;
    }
    resize();
    el.dataset.painted = '';
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    if (!still) {
      gsap.ticker.add(tick);
      window.addEventListener('pointermove', point, { passive: true });
      window.addEventListener('pointerdown', point, { passive: true });
      document.addEventListener('pointerleave', reset);
      window.addEventListener('blur', reset);
    }
    return () => {
      observer.disconnect();
      gsap.ticker.remove(tick);
      window.removeEventListener('pointermove', point);
      window.removeEventListener('pointerdown', point);
      document.removeEventListener('pointerleave', reset);
      window.removeEventListener('blur', reset);
    };
  }, [motion, label, still]);

  return <canvas ref={canvas} className="lines lines-gate" aria-hidden="true" />;
}
