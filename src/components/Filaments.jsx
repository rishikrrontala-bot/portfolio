import { useRef, useLayoutEffect } from 'react';
import { useReducedMotion } from '../lib/hooks';

const TAU = Math.PI * 2;
const { cos, sin } = Math;

// A family of closed curves on the same folded strip. Looking along the folds
// makes the lines gather into bright edges without a bloom or blur pass.
export default function Filaments({ variant = 'gate', paused = false, tension }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    const cv = ref.current;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    let w,
      h,
      frame,
      previous = 0,
      time = 0,
      visible = true;
    const still = paused || reduced;
    const paper = variant === 'paper';
    const footer = variant === 'footer';
    const pointer = { x: 0, y: 0, toX: 0, toY: 0 };
    const onMove = (e) => {
      pointer.toX = e.clientX / window.innerWidth - 0.5;
      pointer.toY = e.clientY / window.innerHeight - 0.5;
    };
    let seed = 77171;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const flecks = Array.from({ length: 850 }, () => [random() * TAU, random(), random(), random()]);
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const s = Math.min(w, h);
      const mobile = w / h < 0.86;
      const strength = tension?.current || 0;
      const t = time * 0.37 + strength * 1.36;
      const mx = pointer.x,
        my = pointer.y;
      const x = paper ? w * (mobile ? 0.72 : 0.79) : footer ? w * 0.83 : w * 0.5;
      const y = paper ? h * (mobile ? 0.225 : 0.22) : footer ? h * 0.87 : h * 0.5;
      const r =
        (paper ? Math.min(w * 0.34, h * 0.303) : footer ? w * 0.265 : s * (mobile ? 0.298 : 0.247)) *
        (1 - strength * 0.09);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((paper ? -0.48 : -0.27) + 0.12 * sin(t * 0.6) + mx * 0.32);
      ctx.scale(paper ? 1.28 : 1.1, paper ? 0.96 : 1);
      ctx.globalCompositeOperation = paper ? 'multiply' : 'lighter';
      const pigment = ctx.createLinearGradient(-r * 0.88, -r, r * 0.65, r * 0.92);
      const palette = paper
        ? ['#9f3216', '#ea5425', '#943618', '#312521', '#e1592e']
        : ['#ff5817', '#ff9959', '#e93b0b', '#ff6823', '#ffba85'];
      palette.forEach((c, i) => pigment.addColorStop(i / 4, c));
      ctx.strokeStyle = pigment;
      const segments = 170;
      const strands = s < 500 ? 106 : paper ? 128 : 156;
      // Sample the moving spine once. Each strand varies continuously across it.
      const spine = [];
      for (let j = 0; j <= segments; j++) {
        const a = (j * TAU) / segments,
          b = a * 2 + t * 0.68,
          c = 3 * a - t * 0.56;
        const radius = 1 + 0.117 * cos(c + 0.66) + 0.065 * sin(4 * a + 0.52 * t) + 0.049 * sin(a + t);
        const pitch = 0.46 * cos(b + mx * 1.8) + 0.106 * sin(c - 1 + my);
        const curl = 0.22 * sin(3 * a + t * 0.51 + my) + 0.114 * cos(a - t);
        spine.push([
          cos(a),
          sin(a),
          radius,
          pitch,
          curl,
          0.2 * sin(a * 2 - t) + 0.1 * cos(5 * a + t * 0.71),
          0.065 * cos(3 * a + 0.84 * t),
        ]);
      }
      for (let i = 0; i < strands; i++) {
        const u = (i / (strands - 1)) * 2 - 1,
          p = u ** 2;
        const hair = i % 13 === 0,
          fine = i % 7 === 0;
        const offset = hair ? 0.035 * cos(i * 32) : 0.004 * sin(i * 16.5);
        const f = u + offset,
          g = sin(f * 3.1 + t * 0.24) * 0.7;
        ctx.beginPath();
        for (let j = 0; j <= segments; j++) {
          const [ca, sa, base, wide, curl, ridge, twist] = spine[j];
          const bend = f * curl + p * twist + mx * 0.085 + my * 0.14 * f;
          const raw = base + f * wide + ridge * (p - 0.27) + g * twist + offset;
          // Keep a clear center for the entry label as the strip folds.
          const radius = tension && raw < 0.55 ? 0.35 + 0.2 * Math.exp((raw - 0.55) * 5) : raw;
          const px = r * (radius * ca - bend * sa + f * 0.07 * my);
          const py = r * (radius * sa + bend * ca + 0.09 * mx * f);
          if (j === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.lineWidth = (hair ? 0.38 : fine ? 0.94 : 0.66) * (mobile ? 0.85 : 1);
        ctx.globalAlpha =
          (paper ? 0.54 : 0.59) * (0.84 + 0.14 * sin(i * 0.36) + 0.12 * sin(i * 2.5)) * (1 - 0.44 * p);
        ctx.stroke();
      }
      ctx.fillStyle = paper ? '#a93e1d' : '#ff8a42';
      for (const [a, v, delta, opacity] of flecks) {
        const dist =
          r * (1.02 + 0.17 * sin(3 * a - t) + Math.pow(v, 2) * 1.04 + 0.09 * sin(t + delta * TAU));
        const ang = a + 0.12 * sin(t * 0.6 + delta * 1.9);
        ctx.globalAlpha = (0.08 + 0.7 * opacity) * (1 - v * 0.76) * (paper ? 0.64 : 1);
        const e = 0.32 + delta * 1.12;
        ctx.fillRect(cos(ang) * dist, sin(ang) * dist, e, e);
      }
      ctx.restore();
    };
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = Math.max(1, Math.round(w * dpr));
      cv.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    const tick = (now) => {
      if (!visible || document.hidden || still) return;
      if (now - previous > 30) {
        time += Math.min(60, now - previous) / 1000;
        previous = now;
        pointer.x += (pointer.toX - pointer.x) * 0.095;
        pointer.y += (pointer.toY - pointer.y) * 0.095;
        draw();
      }
      frame = requestAnimationFrame(tick);
    };
    const resume = () => {
      cancelAnimationFrame(frame);
      if (!still && visible && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const size = new ResizeObserver(fit);
    const viewport = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      resume();
    });
    size.observe(cv);
    viewport.observe(cv);
    fit();
    document.addEventListener('visibilitychange', resume);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      size.disconnect();
      viewport.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', resume);
      window.removeEventListener('pointermove', onMove);
    };
  }, [variant, paused, reduced, tension]);
  return <canvas ref={ref} className={'lines lines-' + variant} aria-hidden="true" />;
}
