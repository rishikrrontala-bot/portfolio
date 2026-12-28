import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { projects, categories } from '../data/site';
import { useArtwork } from '../lib/artwork';
import { useReducedMotion } from '../lib/hooks';
import ProjectPlate from './ProjectPlate';
import './work-index.css';

const ALL = 'All';
const filters = [ALL, ...categories];
const defaultSelection = { filter: ALL, active: projects[0]?.slug, view: 'index' };
let savedSelection = defaultSelection;
const byEntry = new Map();

function selectInitial(locationState) {
  if (locationState?.returning || !categories.includes(locationState?.category)) {
    return savedSelection;
  }
  const filter = locationState.category;
  return {
    ...savedSelection,
    filter,
    active: projects.find((project) => project.category === filter)?.slug,
  };
}

function ProjectStage({ project, position, total, direction, still, onStep }) {
  // The last decoded capture stays visible while the next one loads.
  const [lastCapture, setLastCapture] = useState(project);
  const [opened, setOpened] = useState('');
  const incoming = useRef(null);
  const touchOrigin = useRef(null);
  const swipedAt = useRef(-Infinity);
  const current = project.slug === lastCapture.slug;
  const expose = () => {
    if (still) setLastCapture(project);
    else setOpened(project.slug);
  };

  useEffect(() => {
    if (current) return;
    // Cached captures and generated plates can be ready without a load event.
    const check = requestAnimationFrame(() => {
      const image = incoming.current?.querySelector('img');
      if (image && !image.complete) return;
      if (still) setLastCapture(project);
      else setOpened(project.slug);
    });
    return () => cancelAnimationFrame(check);
  }, [project, current, still]);

  const endSwipe = (event) => {
    const start = touchOrigin.current;
    touchOrigin.current = null;
    if (!start || event.pointerId !== start.id) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.abs(x) < 42 || Math.abs(x) < Math.abs(y) * 1.5) return;
    swipedAt.current = event.timeStamp;
    onStep(x < 0 ? 1 : -1);
  };

  return (
    <figure className="work-stage">
      <Link viewTransition
        to={`/work/${project.slug}`}
        state={{ from: 'work' }}
        aria-label={`View ${project.title}`}
        id="work-preview"
        className="work-viewfinder"
        onKeyDown={(event) => {
          if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          onStep(event.key === 'ArrowLeft' ? -1 : 1);
        }}
        onPointerDown={(event) => {
          if (event.pointerType !== 'touch' || !event.isPrimary) return;
          swipedAt.current = -Infinity;
          touchOrigin.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        }}
        onPointerUp={endSwipe}
        onPointerCancel={() => {
          touchOrigin.current = null;
        }}
        onClick={(event) => {
          if (event.detail && event.timeStamp - swipedAt.current < 400) event.preventDefault();
        }}
      >
        <div className="work-frame work-frame-underlay" key={lastCapture.slug} aria-hidden="true">
          <ProjectPlate
            project={lastCapture}
            showIndex={false}
            className="work-image"
            alt={lastCapture.title}
          />
        </div>
        {!current && (
          <div
            className={`work-frame work-frame-incoming${opened === project.slug ? ' is-open' : ''}`}
            data-direction={direction < 0 ? 'back' : 'forward'}
            key={project.slug}
            ref={incoming}
            onLoadCapture={expose}
            onErrorCapture={expose}
            onAnimationEnd={(event) => {
              if (event.target === event.currentTarget && event.animationName === 'work-frame-open') {
                setLastCapture(project);
              }
            }}
            aria-hidden="true"
          >
            <ProjectPlate
              project={project}
              showIndex={false}
              className="work-image"
              alt={project.title}
            />
          </div>
        )}
        <span className="work-frame-corner" aria-hidden="true" />
      </Link>
      <figcaption className="work-stage-caption">
        <div className="work-stage-context">
          <p className="work-stage-title">{project.title}</p>
          <p className="work-stage-summary">{project.summary}</p>
        </div>
        <div className="work-steppers">
          <button type="button" aria-label="Previous project preview" onClick={() => onStep(-1)}>
            <span aria-hidden="true">←</span>
          </button>
          <span className="t-mono" aria-label={`Project ${position} of ${total}`}>
            {String(position).padStart(2, '0')}/{String(total).padStart(2, '0')}
          </span>
          <button type="button" aria-label="Next project preview" onClick={() => onStep(1)}>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </figcaption>
    </figure>
  );
}

function WorkRows({ shown, active, view, onSelect }) {
  return (
    <ul className={`grid work-rows work-rows-${view}`}>
      {shown.map((project) => (
        <li key={project.slug} className={project.slug === active ? 'is-active' : undefined}>
          <Link viewTransition
            id={`open-${project.slug}`}
            to={`/work/${project.slug}`}
            state={{ from: 'work' }}
            aria-label={project.title}
            aria-current={view === 'index' && project.slug === active ? 'true' : undefined}
            className="work-row-link"
            onFocus={() => onSelect(project.slug)}
            onClick={() => onSelect(project.slug)}
            onPointerMove={(event) => {
              if (event.pointerType === 'mouse') onSelect(project.slug);
            }}
          >
            {view === 'gallery' && (
              <ProjectPlate project={project} showIndex={false} className="work-contact-image" />
            )}
            <div className="work-row-type">
              <span className="t-mono work-row-number" aria-hidden="true">
                {project.index}
              </span>
              <h3>{project.title}</h3>
              <span className="t-mono work-row-year">{project.year}</span>
            </div>
          </Link>
          <ul className="work-row-links" aria-label={`${project.title} project links`}>
            {project.demo && (
              <li>
                <Link viewTransition
                  id={'demo-' + project.slug}
                  to={'/work/' + project.slug}
                  state={{ from: 'work', section: 'demo' }}
                  onClick={() => onSelect(project.slug)}
                >
                  {project.demo}
                </Link>
              </li>
            )}
            {project.links
              .filter((link) => !link.secondary)
              .map((link) => (
                <li key={link.href}>
                  <a href={link.href} target="_blank" rel="noreferrer">
                    {link.label}
                  </a>
                </li>
              ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

export default function WorkIndex() {
  const { state, key } = useLocation();
  const { paused } = useArtwork();
  const reduced = useReducedMotion();
  const still = paused || reduced;
  const [selection, setSelection] = useState(() => byEntry.get(key) ?? selectInitial(state));
  const [changedView, setChangedView] = useState(false);
  const viewId = useId();
  const shown =
    selection.filter === ALL
      ? projects
      : projects.filter((project) => project.category === selection.filter);
  const active = shown.find((project) => project.slug === selection.active) ?? shown[0];

  useEffect(() => {
    savedSelection = selection;
    byEntry.set(key, selection);
  }, [selection, key]);

  const update = (changes) => {
    setSelection((previous) => {
      const next = { ...previous, ...changes };
      if (
        next.filter === previous.filter &&
        next.active === previous.active &&
        next.view === previous.view
      ) {
        return previous;
      }
      return next;
    });
  };

  const selectFilter = (filter) => {
    const available =
      filter === ALL ? projects : projects.filter((project) => project.category === filter);
    const next = available.find((project) => project.slug === active?.slug) ?? available[0];
    update({
      filter,
      active: next?.slug,
      direction: projects.indexOf(next) < projects.indexOf(active) ? -1 : 1,
    });
  };
  const selectProject = (slug) => update({
    active: slug,
    direction: shown.findIndex((project) => project.slug === slug) < shown.indexOf(active) ? -1 : 1,
  });
  const step = (direction) => {
    const next = (shown.indexOf(active) + direction + shown.length) % shown.length;
    update({ active: shown[next].slug, direction });
  };

  return (
    <section id="work" className="work-index" data-still={still || undefined} aria-labelledby="work-title">
      <div className="gutter">
        <header className="work-heading">
          <h2 id="work-title" className="t-display">
            Selected work
          </h2>
          <span className="t-mono work-count" aria-live="polite">
            {shown.length === projects.length
              ? `${projects.length} projects`
              : `${shown.length} of ${projects.length} projects`}
          </span>
        </header>

        <div className="work-controls">
          <div className="work-filters" role="group" aria-label="Filter projects">
            {filters.map((filter) => (
              <button
                type="button"
                key={filter}
                className="t-mono"
                aria-pressed={selection.filter === filter}
                onClick={() => selectFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
          <fieldset className="work-views">
            <legend className="sr-only">Project display</legend>
            {[
              ['index', 'Index'],
              ['gallery', 'Contact sheet'],
            ].map(([view, label]) => (
              <label key={view} className="work-view-choice t-mono">
                <input
                  type="radio"
                  name={viewId}
                  value={view}
                  checked={selection.view === view}
                  onChange={() => {
                    setChangedView(true);
                    update({ view });
                  }}
                />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
        </div>

        {active ? (
          <div className={`work-body work-body-${selection.view}`} data-shift={changedView || undefined}>
            {selection.view === 'index' && (
              <ProjectStage
                project={active}
                position={shown.indexOf(active) + 1}
                total={shown.length}
                direction={selection.direction}
                still={still}
                onStep={step}
              />
            )}
            <WorkRows
              shown={shown}
              active={active.slug}
              view={selection.view}
              onSelect={selectProject}
            />
          </div>
        ) : (
          <p className="work-empty">No projects in this category.</p>
        )}
      </div>
    </section>
  );
}
