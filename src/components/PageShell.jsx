import { useLayoutEffect, useRef } from 'react';
import { useArtwork } from '../lib/artwork';
import './project-zoom.css';
import { useLocation, useNavigationType } from 'react-router-dom';
import { ScrollTrigger } from '../lib/gsap';
import { useReducedMotion, getLenis } from '../lib/hooks';

// Zoom the whole snapshot around the visible cover. Text-only rows on small
// screens use their own bounds when the sticky preview is out of view.
function zoomTarget(link) {
  const slug = link.hash.split('/').pop();
  const preview = document.getElementById('work-preview');
  const cover = link.id === 'atlas-open' ? document.getElementById('map-' + slug) : link;
  const candidates = [cover?.querySelector('img'), preview?.hash === link.hash && preview, link];
  for (const node of candidates) {
    if (!node) continue;
    const { left, top, width, height } = node.getBoundingClientRect();
    if (
      !width ||
      !height ||
      top >= innerHeight ||
      top + height <= 0 ||
      left >= innerWidth ||
      left + width <= 0
    )
      continue;
    const x = left + width / 2,
      y = top + height / 2;
    const scale = Math.min(5, Math.max(1.6, innerWidth / width, innerHeight / height));
    return `translate(${innerWidth / 2 - x * scale}px, ${innerHeight / 2 - y * scale}px) scale(${scale})`;
  }
}
const positions = new Map();
let lastIndex = null;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

export default function PageShell({ children, className = '' }) {
  const reduced = useReducedMotion();
  const { paused } = useArtwork();
  const still = reduced || paused;
  const motionOff = useRef(still);
  useLayoutEffect(() => {
    motionOff.current = still;
  }, [still]);
  const { key, pathname, state } = useLocation(),
    kind = useNavigationType();
  const content = useRef(null);
  useLayoutEffect(() => {
    const el = content.current;
    // Only restore on navigation. Artwork toggles can recreate the router location object.
    const remembered = kind === 'POP' ? positions.get(key) : state?.returning ? lastIndex : null;
    const target = state?.section ? document.getElementById(state.section) : null;
    const active = remembered?.id && document.getElementById(remembered.id);
    const y = remembered
      ? active && remembered.width !== innerWidth && active.id !== 'work-preview'
        ? active.getBoundingClientRect().top + scrollY - remembered.offset
        : remembered.y
      : target
        ? target.getBoundingClientRect().top + scrollY
        : 0;
    const jump = () => {
      const lenis = getLenis();
      if (lenis) {
        lenis.resize();
        lenis.scrollTo(y, { immediate: true, force: true });
      } else window.scrollTo(0, y);
    };
    jump();
    if (!el.closest('[inert]')) {
      const focus = active || target || el.querySelector('h1');
      if (focus) {
        if (!active) focus.setAttribute('tabindex', '-1');
        el.dataset.restoring = '';
        focus.focus({ preventScroll: true });
        delete el.dataset.restoring;
      }
    }
    const root = document.documentElement;
    const returning = pathname === '/' && active && remembered.zoom;
    const opening = pathname !== '/' && lastIndex?.path === pathname && lastIndex.zoom;
    const transform = returning ? zoomTarget(active) : opening;
    root.dataset.zoom = !motionOff.current && transform ? (returning ? 'out' : 'in') : 'none';
    if (transform) root.style.setProperty('--project-zoom', transform);
    const savePosition = (e) => {
      const link = e.target.closest('a[href^="#/"]');
      if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const record = {
        id: link.id,
        width: innerWidth,
        y: window.scrollY,
        offset: link.getBoundingClientRect().top,
      };
      positions.set(key, record);
      if (pathname === '/') {
        lastIndex = null;
        if (link.closest('#work, #world')) {
          record.path = link.hash.slice(1);
          record.zoom = zoomTarget(link);
          lastIndex = record;
        }
      }
    };
    el.addEventListener('click', savePosition, true);
    const id = setTimeout(() => ScrollTrigger.refresh(), 100);
    return () => {
      clearTimeout(id);
      el.removeEventListener('click', savePosition, true);
    };
  }, [kind, key, pathname, state?.section, state?.returning]);
  return (
    <main ref={content} className={className}>
      {children}
    </main>
  );
}
