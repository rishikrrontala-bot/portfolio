import { useRef, useLayoutEffect } from 'react';
import { gsap } from '../lib/gsap';
import { useReducedMotion, lockScroll } from '../lib/hooks';
import { identity, projects } from '../data/site';
import GateField from './GateField';
import { useArtwork } from '../lib/artwork';
import { Mark, MotionToggle } from './Mark';

export default function Preloader({ onEnter, onReveal }) {
  const { paused } = useArtwork();
  const reduced = useReducedMotion();
  const root = useRef(null),
    button = useRef(null),
    label = useRef(null);
  const motion = useRef({ press: 0, open: 0, leaving: false });
  const hold = useRef(null),
    timeline = useRef(null);
  const instant = paused || reduced;

  useLayoutEffect(() => {
    lockScroll(true);
    button.current.focus({ preventScroll: true, focusVisible: false });
    return () => {
      lockScroll(false);
      hold.current?.kill();
      timeline.current?.kill();
    };
  }, []);

  // If motion preferences change mid-flight, never leave the page behind
  // a frozen frame. The same direct path handles keyboard and Skip to work.
  useLayoutEffect(() => {
    if (!instant) return;
    hold.current?.kill();
    if (timeline.current) timeline.current.progress(1);
  }, [instant]);

  function enter(work = false, direct = false) {
    const state = motion.current;
    if (state.leaving) return;
    state.leaving = true;
    hold.current?.kill();
    const el = root.current;
    if (instant || work || direct || !el.querySelector('[data-painted]')) {
      onEnter(work);
      return;
    }
    el.classList.add('leaving');
    onReveal();
    timeline.current = gsap
      .timeline({ onComplete: () => onEnter(false) })
      .to(el.querySelectorAll('[data-out]'), { opacity: 0, duration: 0.12, ease: 'power1.out' }, 0)
      .to(state, { press: 1, duration: 0.13, ease: 'power1.out' }, 0)
      .to(state, { open: 1, duration: 0.72, ease: 'none' }, 0.055);
  }

  function start(e) {
    const state = motion.current;
    if (state.leaving || instant || e.button !== 0 || !e.isPrimary) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    hold.current?.kill();
    // Holding winds up the drawing and opens it before release.
    hold.current = gsap.to(state, {
      press: 1,
      duration: 0.72,
      ease: 'power1.inOut',
      onUpdate: updateRing,
      onComplete: () => enter(),
    });
  }

  function updateRing() {
    label.current?.style.setProperty('--press', motion.current.press);
  }

  function cancel() {
    if (motion.current.leaving) return;
    hold.current?.kill();
    hold.current = gsap.to(motion.current, { press: 0, duration: 0.32, onUpdate: updateRing });
  }

  return (
    <section
      className="opening"
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio introduction"
      ref={root}
      onKeyDown={(e) => {
        if (e.key === 'Escape') enter(false, true);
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
      <GateField motion={motion} label={label} still={instant} />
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
        onClick={(e) => enter(false, e.detail === 0)}
        aria-label="Enter portfolio"
        data-out=""
      >
        <span className="enter-core" ref={label}>
          <svg aria-hidden="true" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="48" pathLength="100" />
          </svg>
          <span>Enter</span>
        </span>
      </button>
      <div className="gate-foot gutter" data-out="">
        <MotionToggle />
        <p className="gate-invite t-mono">
          <span>Click anywhere</span>
          <span>Tap anywhere</span>
        </p>
        <button className="gate-work t-mono" onClick={() => enter(true)}>
          Skip to work <span aria-hidden="true">↘</span>
        </button>
      </div>
    </section>
  );
}
