import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { gsap } from '../lib/gsap';
import { useReducedMotion } from '../lib/hooks';
import now from '../assets/island/now.png';
import agents from '../assets/island/agents.png';
import devices from '../assets/island/devices.png';
import edit from '../assets/island/edit.png';
import shelf from '../assets/island/shelf.png';
import focus from '../assets/island/focus.png';
import { useArtwork } from '../lib/artwork';
import './island-preview.css';

const views = [
  {
    name: 'Now',
    image: now,
    alt: 'The expanded SwiftUI island, with Now Playing beside the Claude Code and Codex activity widget.',
  },
  {
    name: 'Shelf',
    image: shelf,
    alt: 'The empty file shelf in the Mac app, with a drop area and a Choose Files control.',
  },
  { name: 'Devices', image: devices, alt: 'MacBook speakers and a sample list of paired devices.' },
  {
    name: 'Agents',
    image: agents,
    alt: 'Agent activity, Codex session totals and a seven-day history with sample counts.',
  },
  { name: 'Edit widgets', image: edit, alt: 'Editable outlines and move controls around both widgets.' },
  { name: 'Focus timer', image: focus, alt: 'The focus timer widget beside Now Playing.' },
];

function FocusControls({ period, display, started, deadline, choose, toggle, add, left }) {
  const label = deadline ? 'Pause' : !left ? 'Restart' : started ? 'Resume' : 'Start';
  return (
    <div className="island-controls">
      <div className="island-presets" role="group" aria-label="Timer length">
        {[5, 15, 25, 45].map((m) => (
          <button key={m} type="button" aria-pressed={m * 60 === period} onClick={() => choose(m)}>
            {m}m
          </button>
        ))}
      </div>
      <div className="timer-actions">
        <button type="button" onClick={toggle}>
          {label}
        </button>
        <button
          type="button"
          onClick={add}
          disabled={!left || period + 300 > 86400}
          aria-label="Add 5 minutes"
        >
          +5 min
        </button>
        <button type="button" onClick={() => choose(period / 60)}>
          Reset
        </button>
      </div>
      <span className="island-readout" role="timer">
        {display}
      </span>
    </div>
  );
}

export default function IslandPreview() {
  const { paused } = useArtwork();
  const [view, select] = useState(0);
  const [compact, fold] = useState(false);
  const [zoom, inspect] = useState(false);
  const pane = useRef(null);
  const hover = useRef(null);
  const marker = useId();
  const reduced = useReducedMotion();
  const still = paused || reduced;
  useLayoutEffect(() => {
    const screen = pane.current;
    const feature = screen.closest('.island-feature');
    if (still || !feature) return;
    // Hinge the display at its bottom edge. Leave the controls on the page
    // so their hit targets stay put while the screen settles.
    const ctx = gsap.context(() => {
      gsap.timeline({
        scrollTrigger: { trigger: screen, start: 'top 102%', end: 'top 59%', scrub: true },
        defaults: { ease: 'power2.out' },
      })
        .from(screen, {
          transformOrigin: '50% 100%', transformPerspective: 1400,
          rotateX: -37, scale: 0.87, duration: 1,
        }, 0)
        .from('.island-backdrop', { scale: 1.28, duration: 1 }, 0)
        .from('.feature-copy h2', { xPercent: -6, duration: 0.8 }, 0);
    }, feature);
    return () => ctx.revert();
  }, [still]);
  const [peeking, peek] = useState(false);
  const expanded = !compact || peeking;
  const timer = view === 5;
  const stage = views[view];
  useEffect(() => () => clearTimeout(hover.current), []);
  function switchView(i) {
    select(i);
    fold(false);
    peek(false);
    inspect(false);
    clearTimeout(hover.current);
    if (pane.current) pane.current.scrollLeft = 0;
  }
  function openOnHover(event) {
    clearTimeout(hover.current);
    if (
      event.pointerType === 'mouse' &&
      compact &&
      !paused &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      hover.current = setTimeout(() => peek(true), 50);
  }
  function leave() {
    clearTimeout(hover.current);
    peek(false);
  }
  function flip() {
    leave();
    fold(!compact);
    inspect(false);
  }
  const [period, setPeriod] = useState(25 * 60);
  const [left, setLeft] = useState(period);
  const [started, setStarted] = useState(false);
  const [deadline, setDeadline] = useState(null);

  const remaining = useRef(period * 1000);
  useEffect(() => {
    if (!deadline) return;
    const tick = () => {
      const ms = Math.max(0, deadline - Date.now());
      remaining.current = ms;
      setLeft(Math.ceil(ms / 1000));
      if (ms === 0) setDeadline(null);
    };
    tick();
    const task = setInterval(tick, 200);
    return () => clearInterval(task);
  }, [deadline]);
  function choose(minutes) {
    const seconds = minutes * 60;
    remaining.current = seconds * 1000;
    setStarted(false);
    setPeriod(seconds);
    setLeft(seconds);
    setDeadline(null);
  }
  function toggle() {
    if (deadline) {
      remaining.current = Math.max(0, deadline - Date.now());
      setLeft(Math.ceil(remaining.current / 1000));
      setDeadline(null);
    } else {
      if (!left) remaining.current = period * 1000;
      setStarted(true);
      setDeadline(Date.now() + remaining.current);
    }
  }
  function add() {
    if (period + 300 > 86400 || !left || (deadline && deadline <= Date.now())) return;
    remaining.current += 300000;
    setPeriod((n) => n + 300);
    setLeft((n) => n + 300);
    if (deadline) setDeadline(deadline + 300000);
  }
  const clock =
    left >= 3600
      ? [Math.floor(left / 3600), Math.floor((left % 3600) / 60), left % 60]
      : [Math.floor(left / 60), left % 60];
  const display = clock.map((v) => String(v).padStart(2, '0')).join(':');

  return (
    <div className={'island-study' + (still ? ' still' : '')}>
      <div
        className="island-window"
        ref={pane}
        data-zoom={zoom ? 'yes' : 'no'}
        data-lenis-prevent-horizontal=""
        tabIndex={zoom ? 0 : -1}
        aria-label="Ledge Vale preview"
      >
        <div className="island-display">
          <div className="island-desktop">
            <div className="island-backdrop" aria-hidden="true" />
            <div
              className={'island-native' + (expanded ? '' : ' folded') + (peeking ? ' peek' : '')}
              onPointerEnter={openOnHover}
              onPointerLeave={leave}
            >
              <img
                key={stage.name}
                src={stage.image}
                draggable="false"
                width="2172"
                height="756"
                alt={stage.alt}
                className="native-still"
              />
              {expanded && (
                <div className="island-hotspots">
                  {views.slice(0, 5).map(({ name }, i) => (
                    <button
                      key={name}
                      type="button"
                      aria-label={'Show ' + name}
                      aria-pressed={view === i}
                      className={'island-target target-' + i}
                      style={{ top: ((42 + 38 * (i === 4 ? 1 : i)) / 252) * 100 + '%' }}
                      onClick={() => {
                        select(i);
                        fold(false);
                        leave();
                      }}
                    />
                  ))}
                  {view === 4 && (
                    <button
                      type="button"
                      aria-label="Done editing"
                      className="island-done"
                      onClick={() => switchView(0)}
                    />
                  )}
                  {view === 0 && (
                    <button
                      type="button"
                      aria-label="Open agent activity"
                      className="island-stats"
                      onClick={() => switchView(3)}
                    />
                  )}
                </div>
              )}
              {timer && started && (
                <div className="native-running" aria-hidden="true">
                  <svg viewBox="0 0 48 48">
                    <circle cx="24" cy="24" r="20" fill="none" stroke="#343434" strokeWidth="3.4" />
                    <circle
                      cx="24"
                      cy="24"
                      r="20"
                      fill="none"
                      stroke="white"
                      strokeWidth="3.4"
                      pathLength="1"
                      strokeDasharray="1"
                      strokeDashoffset={left / period}
                      transform="rotate(-90 24 24)"
                    />
                    <path
                      d={deadline ? 'M19 19v10m10-10v10' : 'M20 18v12l10-6z'}
                      stroke="#fff"
                      strokeWidth="2.5"
                      fill={deadline ? 'none' : 'white'}
                    />
                  </svg>
                  <span>{display}</span>
                </div>
              )}
              <button
                type="button"
                aria-label={compact ? 'Expand island' : 'Collapse island'}
                className="island-toggle"
                onClick={flip}
                aria-expanded={expanded}
              >
                {!expanded && (
                  <>
                    <span className="notch-note">{started ? display : '87'}</span>
                    <span className="notch-sensor" />
                  </>
                )}
              </button>
            </div>
            <span className="island-stamp t-mono">Ledge Vale for Mac / Sample data</span>
          </div>
        </div>
      </div>
      <div className="island-options gutter">
        <div className="island-views" role="group" aria-label="Mac app views">
          {views.map((v, i) => (
            <button key={v.name} type="button" aria-pressed={i === view} onClick={() => switchView(i)}>
              {v.name}
              {i === view && !still && (
                <motion.span
                  aria-hidden="true"
                  className="view-track"
                  layoutId={marker}
                  transition={{ type: 'spring', stiffness: 480, damping: 39 }}
                />
              )}
            </button>
          ))}
        </div>
        <div className="island-adjust">
          <button type="button" onClick={flip}>
            {compact ? 'Expand' : 'Collapse'}
          </button>
          <button
            type="button"
            aria-pressed={zoom}
            onClick={() => {
              if (!zoom) fold(false);
              inspect(!zoom);
            }}
          >
            {zoom ? 'Fit view' : 'Enlarge'}
          </button>
        </div>
      </div>
      {zoom ? (
        <p className="island-zoom-tip gutter" role="status">
          {view === 0
            ? 'Scroll sideways from Now Playing to Claude Code and Codex.'
            : 'Scroll sideways to see the whole island.'}
        </p>
      ) : (
        <p className="island-zoom-tip island-touch-tip gutter">
          Tap Enlarge, then swipe sideways to read the {view === 0 ? 'two panels' : 'details'}.
        </p>
      )}
      {timer && <FocusControls {...{ period, display, started, deadline, choose, toggle, add, left }} />}
    </div>
  );
}
