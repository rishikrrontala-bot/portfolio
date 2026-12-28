import { useLayoutEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigationType } from 'react-router-dom';
import { ScrollTrigger } from '../lib/gsap';
import { useReducedMotion, getLenis } from '../lib/hooks';

const EASE = [0.16, 1, 0.3, 1];
const positions = new Map();
let lastIndex = null;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

export default function PageShell({ children, className = '' }) {
  const reduced = useReducedMotion();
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
      ? active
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
        focus.focus({ preventScroll: true });
      }
    }
    const savePosition = (e) => {
      const link = e.target.closest('a[href^="#/"]');
      if (!link) return;
      const record = { id: link.id, y: window.scrollY, offset: link.getBoundingClientRect().top };
      positions.set(key, record);
      if (pathname === '/' && link.closest('#work')) lastIndex = record;
    };
    el.addEventListener('click', savePosition, true);
    const id = setTimeout(() => ScrollTrigger.refresh(), 100);
    return () => {
      clearTimeout(id);
      el.removeEventListener('click', savePosition, true);
    };
  }, [kind, key, pathname, state?.section, state?.returning]);
  if (reduced)
    return (
      <main ref={content} className={className}>
        {children}
      </main>
    );
  return (
    <>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[85] bg-ink"
        style={{ transformOrigin: 'top' }}
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0, transition: { duration: 0.54, ease: EASE } }}
        exit={{ scaleY: 0, transition: { duration: 0 } }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[86] bg-ink"
        style={{ transformOrigin: 'bottom' }}
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 0 }}
        exit={{ scaleY: 1, transition: { duration: 0.36, ease: EASE } }}
      />
      <main ref={content} className={className}>
        {children}
      </main>
    </>
  );
}
