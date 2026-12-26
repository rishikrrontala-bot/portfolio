import { useRef, useLayoutEffect } from 'react';
import { gsap } from '../lib/gsap';
import { useReducedMotion, lockScroll } from '../lib/hooks';
import { identity, projects } from '../data/site';
import Filaments from './Filaments';
import { useArtwork } from '../lib/artwork';
import { Mark, MotionToggle } from './Mark';

export default function Preloader({ onEnter, onReveal }) {
  const { paused } = useArtwork();
  const reduced = useReducedMotion();
  const root = useRef(null),
    button = useRef(null),
    tension = useRef(0);
  const leaving = useRef(false),
    hold = useRef(null),
    timeline = useRef(null);
  const instant = paused || reduced;

  useLayoutEffect(() => {
    lockScroll(true);
    button.current.focus({ preventScroll: true, focusVisible: false });
    const pressure = tension;
    return () => {
      lockScroll(false);
      hold.current?.kill();
      timeline.current?.kill();
      gsap.killTweensOf(pressure);
    };
  }, []);
  function enter(work = false) {
    if (leaving.current) return;
    leaving.current = true;
    hold.current?.kill();
    const el = root.current;
    onReveal();
    if (instant || work) {
      onEnter(work);
      return;
    }
    el.classList.add('leaving');
    const tl = gsap.timeline({ onComplete: () => onEnter(false) });
    timeline.current = tl;
    tl.to(el.querySelectorAll('[data-out]'), { opacity: 0, duration: 0.19, ease: 'power1.out' }, 0)
      .to(tension, { current: 1, duration: 0.24, ease: 'power2.inOut' }, 0)
      .to(
        el.querySelector('.lines'),
        { scale: 4.8, rotation: 47, duration: 1.03, ease: 'power3.inOut' },
        0.08,
      )
      .fromTo(
        el,
        { '--hole': '0vmax' },
        { '--hole': '82vmax', duration: 0.8, ease: 'power3.inOut' },
        0.26,
      );
  }
  function start(e) {
    if (leaving.current || instant || e.button !== 0 || !e.isPrimary) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    hold.current?.kill();
    gsap.killTweensOf(tension);
    hold.current = gsap.to(tension, {
      current: 1,
      duration: 0.86,
      ease: 'power2.out',
      onUpdate: () => root.current?.style.setProperty('--press', tension.current),
      onComplete: () => enter(),
    });
  }
  function cancel() {
    if (leaving.current) return;
    hold.current?.kill();
    gsap.to(tension, {
      current: 0,
      duration: 0.5,
      onUpdate: () => root.current?.style.setProperty('--press', tension.current),
    });
  }
  return (
    <section
      className="opening"
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio introduction"
      ref={root}
      onKeyDown={(e) => {
        if (e.key === 'Escape') enter();
        if (e.key === 'Tab') {
          const items = [...root.current.querySelectorAll('button:not([disabled])')];
          if (e.shiftKey && document.activeElement === items[0]) {
            items.at(-1).focus();
            e.preventDefault();
          } else if (!e.shiftKey && document.activeElement === items.at(-1)) {
            items[0].focus();
            e.preventDefault();
          }
        }
      }}
    >
      <Filaments tension={tension} paused={paused} />
      <div className="gate-bar gutter" data-out="">
        <span className="credit t-mono">
          <Mark />
          {identity.name}
        </span>
        <span className="t-mono gate-edition">Portfolio &nbsp;/&nbsp; {projects[0].year}</span>
      </div>
      <button
        className="enter-button"
        type="button"
        ref={button}
        onPointerDown={start}
        onPointerCancel={cancel}
        onClick={() => enter()}
        aria-label="Enter portfolio"
        data-out=""
      >
        <svg aria-hidden="true" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="48" pathLength="100" />
        </svg>
        <span>Enter</span>
      </button>
      <div className="gate-foot gutter" data-out="">
        <MotionToggle />
        <p className="gate-invite t-mono">{instant ? 'Click to enter' : 'Click or hold to enter'}</p>
        <button className="gate-work t-mono" onClick={() => enter(true)}>
          Skip to work <span aria-hidden="true">↘</span>
        </button>
      </div>
    </section>
  );
}
