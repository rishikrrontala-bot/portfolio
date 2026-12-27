import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useMediaQuery } from '../lib/hooks';
import { useArtwork } from '../lib/artwork';
import './ink-cursor.css';

const MOUSE =
  '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)';

function shapeFor(target, dragging) {
  if (dragging) return 'pan';
  if (
    !target ||
    target.closest('textarea, select, input:not([type=radio]), [contenteditable=true], button:disabled')
  )
    return null;
  if (target.closest('.work-viewfinder, .work-contact-image, .atlas-project, .project-next-image'))
    return 'view';
  if (target.closest('.plane-window')) return 'pan';
  if (target.matches('.enter-button')) return 'point';
  if (target.closest('a, button, summary, label, input[type=radio]')) return 'link';
  return 'point';
}

// The center stays on the hit point. Only the surrounding curves have inertia.
export default function InkCursor() {
  const { paused } = useArtwork();
  const enabled = useMediaQuery(MOUSE) && !paused;
  const [mount] = useState(() => {
    const node = document.createElement('div');
    node.style.display = 'contents';
    return node;
  });

  useEffect(() => {
    if (!enabled) return;
    const html = document.documentElement;
    const layer = mount.firstElementChild;
    const coil = layer.querySelector('.ink-coil');
    let x = 0,
      y = 0,
      tailX = 0,
      tailY = 0,
      spin = 0,
      last = 0,
      raf = 0;
    let active = false,
      pressed = false,
      dragging = false;
    function settle(now) {
      raf = 0;
      const dt = Math.max(0, Math.min(now - last, 36));
      last = now;
      const decay = Math.exp(-dt / 54);
      const dx = (tailX - x) * decay;
      const dy = (tailY - y) * decay;
      tailX = x + dx;
      tailY = y + dy;
      const distance = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const stretch = Math.min(0.35, distance * 0.007);
      const follow = Math.min(distance * 0.32, 11);
      coil.style.transform = `rotate(${angle}rad) translateX(${follow}px) scale(${1 + stretch},${1 - stretch * 0.6}) rotate(${spin - angle}rad)`;
      if (distance > 0.25) raf = requestAnimationFrame(settle);
    }
    function hide() {
      cancelAnimationFrame(raf);
      raf = 0;
      active = pressed = dragging = false;
      html.classList.remove('has-ink-cursor');
      mount.remove();
    }
    function paint(target) {
      const mode = shapeFor(target, dragging);
      if (!mode) {
        hide();
        return;
      }
      // Native modal dialogs sit above every z-index in the main document.
      const parent = target?.closest('dialog[open]') || document.body;
      if (mount.parentNode !== parent) parent.appendChild(mount);
      if (layer.dataset.mode !== mode) layer.dataset.mode = mode;
      layer.toggleAttribute('data-pressed', pressed);
      layer.toggleAttribute('data-core', Boolean(target?.closest('.enter-core')));
      layer.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      if (!active) {
        tailX = x;
        tailY = y;
        last = performance.now();
        html.classList.add('has-ink-cursor');
        active = true;
      }
      if (!raf) raf = requestAnimationFrame(settle);
    }
    function pointer(e) {
      // Tabbing can scroll a new element under a stationary mouse.
      // Wait for physical input before switching back from keyboard mode.
      if (!active && e.type === 'pointerover') return;
      if (e.pointerType !== 'mouse' || !e.isPrimary) {
        hide();
        return;
      }
      if (e.type === 'pointerdown' && e.button === 0) {
        pressed = true;
        dragging = Boolean(e.target.closest('.plane-window'));
      }
      if (!(e.buttons & 1)) pressed = dragging = false;
      if (active)
        spin = (spin + Math.min(24, Math.hypot(x - e.clientX, y - e.clientY)) * 0.012) % (Math.PI * 2);
      x = e.clientX;
      y = e.clientY;
      paint(e.type === 'pointerup' ? document.elementFromPoint(x, y) : e.target);
    }
    const refresh = () => {
      if (active) paint(document.elementFromPoint(x, y));
    };
    const keyboard = (event) => {
      if (event.key === 'Tab') hide();
    };
    const events = new AbortController();
    const options = { passive: true, capture: true, signal: events.signal };
    for (const type of ['pointermove', 'pointerover', 'pointerdown', 'pointerup']) {
      window.addEventListener(type, pointer, options);
    }
    document.addEventListener('toggle', refresh, options);
    document.addEventListener('keydown', keyboard, options);
    document.addEventListener('pointerleave', hide, { signal: events.signal });
    document.addEventListener('visibilitychange', hide, options);
    window.addEventListener('blur', hide, { signal: events.signal });
    window.addEventListener('pointercancel', hide, options);
    return () => {
      events.abort();
      hide();
    };
  }, [enabled, mount]);

  if (!enabled) return null;
  return createPortal(
    <div className="ink-cursor" aria-hidden="true">
      <div className="ink-coil">
        <svg viewBox="-22 -22 44 44" fill="none" aria-hidden="true">
          {Array.from({ length: 7 }, (_, index) => (
            <ellipse
              key={index}
              cx="1.8"
              rx="13.3"
              ry="18.5"
              transform={'rotate(' + (index * 360) / 7 + ')'}
            />
          ))}
        </svg>
      </div>
      <div className="ink-pin" />
      <div className="ink-disc">
        <span>View</span>
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M16 2v28M11 7l5-5 5 5M11 25l5 5 5-5M2 16h28M7 11l-5 5 5 5M25 11l5 5-5 5" />
        </svg>
      </div>
    </div>,
    mount,
  );
}
