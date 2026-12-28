import { useLayoutEffect, useRef, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { projects as catalog, worldFragments } from '../data/site';
import tones from '../data/atlas-tones.json';
import { centerOffset, planeCells } from '../lib/world';
import { useArtwork } from '../lib/artwork';
import { useReducedMotion } from '../lib/hooks';
import './atlas-strip.css';
import ProjectPlate from './ProjectPlate';

/**
 * Drag-to-explore infinite plane. Tiles are laid out on a cols×rows grid sized
 * from the content (see lib/world.js) and wrapped modulo the grid size, so the
 * plane never ends in any direction and every project is on it.
 * Desktop drags in 2D; touch drags horizontally only so the page can still
 * scroll vertically through it.
 */
// Atlas has its own visual order. Keep it independent of Selected Work.
const projects = [...catalog].sort((a, b) => (tones[a.slug] ?? 255) - (tones[b.slug] ?? 255));
const notes = projects.map((project) => worldFragments.find((note) => note.slug === project.slug));
const atlasPositions = new Map();
let lastPoint = null;
export default function WorldGrid() {
  const wrap = useRef(null);
  const plane = useRef(null);

  const nudge = useRef(null);
  const jump = useRef(null);
  const strip = useRef(null);
  const reading = useRef(false);
  function trackReading(event) {
    if (event.pointerType !== 'mouse') return;
    reading.current = Boolean(
      event.target.closest('.atlas-project, .atlas-note p, .atlas-strip button'),
    );
  }
  const { paused } = useArtwork();
  const reduced = useReducedMotion();
  const still = paused || reduced;
  const { key: entry } = useLocation();
  const [selected, select] = useState(() => (atlasPositions.get(entry) ?? lastPoint)?.project ?? null);
  const currentProject = useRef(selected);
  const [preview, previewProject] = useState(null);
  const label = preview ?? selected;

  function locate(project, button) {
    const row = strip.current;
    const left = button.offsetLeft + button.offsetWidth / 2 - row.clientWidth / 2;
    row.scrollTo({ left, behavior: still ? 'instant' : 'smooth' });
    currentProject.current = project;
    select(project);
    previewProject(null);
    jump.current?.(project.slug);
  }

  /* Interleave work and thinking so the plane reads as an index, not a gallery. */
  const { cols: COLS, rows: ROWS, cells } = useMemo(() => planeCells(projects, notes), []);

  useLayoutEffect(() => {
    const wrapEl = wrap.current;
    const planeEl = plane.current;
    if (!wrapEl || !planeEl) return undefined;

    const row = strip.current;
    const savedPoint = atlasPositions.get(entry) ?? lastPoint;
    const tiles = Array.from(planeEl.children);
    let flight = null;
    const wrapNumber = (min, max, x) => min + ((((x - min) % (max - min)) + (max - min)) % (max - min));
    let raf = 0;
    const update = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const state = {
      x: 0,
      y: 0,
      tx: 0,
      ty: 0,
      tileW: 0,
      tileH: 0,
      dragging: false,
      lastX: 0,
      lastY: 0,
      moved: false,
    };

    const measure = () => {
      const old = state.tileW;
      const oldH = state.tileH;
      const w = wrapEl.clientWidth;
      const h = wrapEl.clientHeight;
      // Tiles wrap within one grid period, so the period must be at least one
      // tile wider and taller than the window onto it or a blank band shows at
      // the far edge. On very wide screens that means larger tiles.
      state.tileW = Math.max(
        w < 720 ? 232 : Math.min(400, Math.max(280, w / 3.15)),
        w / (COLS - 1),
        h / ((ROWS - 1) * 0.81),
      );
      state.tileH = state.tileW * 0.81;
      if (old && oldH) {
        flight = null;
        state.x = state.tx = (state.tx * state.tileW) / old;
        state.y = state.ty = (state.ty * state.tileH) / oldH;
      }
      tiles.forEach((t) => {
        t.style.width = `${state.tileW - 16}px`;
        t.style.height = `${state.tileH - 16}px`;
      });
      update();
    };

    const ro = new ResizeObserver(measure);
    ro.observe(wrapEl);

    const gridW = () => state.tileW * COLS;
    const gridH = () => state.tileH * ROWS;

    // Where tile i sits for a given plane offset, wrapped into one period.
    const at = (i, x, y) => [
      wrapNumber(-state.tileW, gridW() - state.tileW, (i % COLS) * state.tileW + x),
      wrapNumber(-state.tileH, gridH() - state.tileH, Math.floor(i / COLS) * state.tileH + y),
    ];

    const render = () => {
      tiles.forEach((t, i) => {
        const [px, py] = at(i, state.x, state.y);
        t.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      });
    };

    // Keep the same wrapping coordinates for hand movement and idle drift.
    let visible = false;
    let keyboardFocus = false;
    let previous = 0;
    let pace = 1;
    let resumeAt = savedPoint ? performance.now() + 4000 : 0;
    const rest = (ms) => {
      resumeAt = performance.now() + ms;
      previous = 0;
      update();
    };
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      previous = 0;
      if (visible) update();
    });
    visibility.observe(wrapEl);

    function draw(now) {
      raf = 0;
      const drifting = visible && !still && !keyboardFocus && !state.dragging && !flight;
      if (drifting && now > resumeAt && previous) {
        const dt = Math.min(50, now - previous) / 1000;
        const gain = Math.min(1, (now - resumeAt) / 850);
        // Brake quickly for reading, then coast back to cruise speed.
        const target = reading.current ? 0.045 : 1;
        const seconds = reading.current ? 0.11 : 0.34;
        pace += (target - pace) * (1 - Math.exp(-dt / seconds));
        const distance = dt * Math.min(44, state.tileW * 0.12) * gain * pace;
        state.tx -= distance;
        state.x -= distance;
        state.ty -= distance * 0.22;
        state.y -= distance * 0.22;
      }
      previous = now;
      if (flight) {
        const t = Math.min(1, Math.max(0, (now - flight.start) / 630));
        const progress = 1 - (1 - t) ** 4;
        state.x = flight.x + (state.tx - flight.x) * progress;
        state.y = flight.y + (state.ty - flight.y) * progress;
        if (t === 1) {
          flight = null;
          update();
        }
      } else {
        const ease = still || state.dragging ? 1 : 0.26;
        state.x += (state.tx - state.x) * ease;
        state.y += (state.ty - state.y) * ease;
      }
      render();
      if (drifting || flight || Math.abs(state.x - state.tx) + Math.abs(state.y - state.ty) > 0.2)
        update();
    }
    jump.current = (slug) => {
      const i = cells.findIndex((cell) => cell.project?.slug === slug);
      if (i < 0) return;
      rest(5500);
      flight = still ? null : { start: performance.now(), x: state.x, y: state.y };
      state.tx = centerOffset(state.x, i % COLS, state.tileW, COLS, wrapEl.clientWidth);
      state.ty = centerOffset(state.y, Math.floor(i / COLS), state.tileH, ROWS, wrapEl.clientHeight);
      update();
    };
    function interrupt() {
      flight = null;
      state.tx = state.x;
      state.ty = state.y;
      currentProject.current = null;
      select(null);
    }
    measure();
    if (savedPoint) {
      state.x = state.tx = savedPoint.x * state.tileW;
      state.y = state.ty = savedPoint.y * state.tileH;
    } else {
      state.x = state.tx = wrapEl.clientWidth < 720 ? 16 : 54;
      state.y = state.ty = 10;
    }
    if (savedPoint) row.scrollLeft = savedPoint.left;
    render();
    const down = (e) => {
      if (e.button !== 0 || !e.isPrimary) return;
      if (flight) interrupt();
      Object.assign(state, { dragging: true, moved: false, lastX: e.clientX, lastY: e.clientY });
    };
    const move = (e) => {
      if (!state.dragging || !e.isPrimary) return;
      const dx = e.clientX - state.lastX,
        dy = e.clientY - state.lastY;
      if (!state.moved && Math.hypot(dx, dy) < 6) return;
      if (!state.moved) {
        interrupt();
        wrapEl.setPointerCapture?.(e.pointerId);
      }
      state.moved = true;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      state.tx += dx;
      if (e.pointerType !== 'touch') state.ty += dy;
      update();
    };
    const up = () => {
      if (!state.dragging) return;
      state.dragging = false;
      rest(1400);
    };
    const click = (e) => {
      if (state.moved && e.detail !== 0) {
        e.stopPropagation();
        e.preventDefault();
      }
    };
    wrapEl.addEventListener('click', click, true);
    wrapEl.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    nudge.current = (dx, dy) => {
      rest(2400);
      if (flight) interrupt();
      currentProject.current = null;
      select(null);
      state.tx += state.tileW * dx;
      state.ty += state.tileH * dy;
      update();
    };
    const key = (e) => {
      const directions = { ArrowRight: [-1, 0], ArrowLeft: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] };
      if (directions[e.key]) {
        e.preventDefault();
        nudge.current(...directions[e.key]);
      }
    };
    wrapEl.addEventListener('keydown', key);
    const focusIn = (e) => {
      if (state.dragging || wrapEl.closest('[data-restoring]')) return;
      keyboardFocus = e.target.matches(':focus-visible');
      const i = tiles.findIndex((t) => t.contains(e.target));
      if (i < 0) return;
      interrupt();
      const [px, py] = at(i, state.x, state.y);
      state.tx = state.x + (wrapEl.clientWidth - state.tileW) / 2 - px;
      state.ty = state.y + (wrapEl.clientHeight - state.tileH) / 2 - py;
      update();
    };
    const unscroll = () => {
      if (wrapEl.scrollLeft || wrapEl.scrollTop) wrapEl.scrollTo(0, 0);
    };
    const focusOut = () => {
      keyboardFocus = false;
      rest(1200);
    };
    wrapEl.addEventListener('focusout', focusOut);
    wrapEl.addEventListener('focusin', focusIn);

    wrapEl.addEventListener('scroll', unscroll);

    return () => {
      lastPoint = {
        x: state.x / state.tileW, y: state.y / state.tileH,
        left: row.scrollLeft, project: currentProject.current,
      };
      atlasPositions.set(entry, lastPoint);
      cancelAnimationFrame(raf);
      ro.disconnect();
      visibility.disconnect();
      wrapEl.removeEventListener('focusout', focusOut);
      wrapEl.removeEventListener('pointerdown', down);
      wrapEl.removeEventListener('keydown', key);
      wrapEl.removeEventListener('focusin', focusIn);
      wrapEl.removeEventListener('click', click, true);
      wrapEl.removeEventListener('scroll', unscroll);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [COLS, ROWS, cells, still, entry]);

  return (
    <section
      id="world"
      className="relative bg-ink text-bone"
      onPointerMove={trackReading}
      onPointerLeave={() => {
        reading.current = false;
      }}
    >
      <div className="map-nav gutter">
        <div>
          <h2 className="t-display">Atlas</h2>
          <p>Pick a cover to find its project, or drag the map to explore.</p>
        </div>
        <div className="atlas-controls">
          {[
            [1, 0, 'left', '←'],
            [0, 1, 'up', '↑'],
            [0, -1, 'down', '↓'],
            [-1, 0, 'right', '→'],
          ].map(([x, y, name, icon]) => (
            <button
              type="button"
              key={name}
              className="round"
              aria-label={'Look ' + name}
              onClick={() => nudge.current?.(x, y)}
            >
              {icon}
            </button>
          ))}
        </div>
      </div>
      <div className="atlas-finder gutter" data-still={still || undefined}>
        <div className="atlas-readout" aria-live="polite">
          <span className="t-mono">
            {label ? String(projects.indexOf(label) + 1).padStart(2, '0') : projects.length} /{' '}
            {label ? projects.length : 'Projects'}
          </span>
          {label && <span>{label.title}</span>}
          {selected && (!preview || preview === selected) && (
            <Link viewTransition id="atlas-open" to={'/work/' + selected.slug} state={{ from: 'world' }}>
              Open project
            </Link>
          )}
        </div>
        <div
          ref={strip}
          className="atlas-strip"
          role="group"
          aria-label="Find a project on the map"
          data-lenis-prevent-horizontal=""
          onPointerLeave={() => previewProject(null)}
        >
          {projects.map((project) => (
            <button
              key={project.slug}
              type="button"
              aria-label={'Find ' + project.title}
              aria-pressed={selected === project}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') previewProject(project);
              }}
              onFocus={(e) => {
                if (e.target.matches(':focus-visible')) previewProject(project);
              }}
              onBlur={() => previewProject(null)}
              onClick={(e) => locate(project, e.currentTarget)}
            >
              <span aria-hidden="true">
                <ProjectPlate
                  project={project}
                  variant="cover"
                  showIndex={false}
                  className="h-full w-full"
                />
              </span>
            </button>
          ))}
        </div>
      </div>
      <div
        ref={wrap}
        role="region"
        aria-label="Draggable index of work and notes. Use arrow keys to move."
        tabIndex={0}
        data-still={still || undefined}
        className="plane-window relative w-full overflow-hidden select-none"
        style={{
          height: 'clamp(420px, 74vh, 760px)',
          touchAction: 'pan-y',
          cursor: 'grab',
        }}
      >
        <div ref={plane} className="absolute inset-0">
          {cells.map((cell, i) => (
            <div key={i} className="absolute left-0 top-0 m-2 will-change-transform">
              <Cell cell={cell} selected={selected?.slug === cell.project?.slug && !!selected} />
            </div>
          ))}
        </div>

        {/* Edge fades so tiles dissolve rather than getting guillotined. */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(to right, #100F0D 0%, transparent 2%, transparent 98%, #100F0D 100%),' +
              'linear-gradient(to bottom, #100F0D 0%, transparent 5%, transparent 95%, #100F0D 100%)',
          }}
          aria-hidden="true"
        />
      </div>
    </section>
  );
}

function Cell({ cell, selected }) {
  if (cell.kind === 'project') {
    return (
      <Link
        viewTransition
        state={{ from: 'world' }}
        to={`/work/${cell.project.slug}`}
        data-selected={selected || undefined}
        className="atlas-project group block h-full w-full"
        id={'map-' + cell.project.slug}
        draggable={false}
      >
        <ProjectPlate
          project={cell.project}
          variant="cover"
          showIndex={false}
          className="h-[calc(100%-58px)] w-full transition-transform duration-700 ease-expo group-hover:scale-[1.03]"
        />
        <div className="pt-2">
          <p className="font-display text-[15px] font-semibold uppercase tracking-tighter text-bone transition-colors duration-500 group-hover:text-terra">
            {cell.project.title}
          </p>
          <p className="t-mono mt-1 text-bone/55">{cell.project.category}</p>
        </div>
      </Link>
    );
  }

  if (cell.kind === 'blank') return <div className="h-full w-full" aria-hidden="true" />;

  if (cell.kind === 'stat') {
    return (
      <div className="flex h-full w-full flex-col justify-between rounded-[3px] border border-bone/15 p-5">
        <span className="t-mono text-bone/55">{cell.label}</span>
        <span className="t-display text-terra" style={{ fontSize: 'clamp(28px, 3.2vw, 46px)' }}>
          {cell.value}
        </span>
      </div>
    );
  }

  return (
    <div className="atlas-note">
      <p
        className="font-display font-medium leading-[1.13] tracking-tighter text-bone/90"
        style={{ fontSize: 'clamp(18px, 1.7vw, 26px)' }}
      >
        <small className="block mb-3 t-mono text-[#ff895c]">
          {projects.find((p) => p.slug === cell.slug)?.title}
        </small>
        {cell.text}
      </p>
    </div>
  );
}
