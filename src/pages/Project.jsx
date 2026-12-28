import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { identity, projects } from '../data/site';
import { ProjectDemo } from '../components/ProjectDemo';
import { scrollTo } from '../lib/hooks';
import Contact from '../components/Contact';
import BlackoutRehearsal from '../components/BlackoutRehearsal';
import Encoder from '../components/Encoder';
import PageShell from '../components/PageShell';
import ProjectPlate from '../components/ProjectPlate';
import safeCurtain from '../assets/blackout-safe.jpg';
import './project.css';

function ProjectTitle({ title }) {
  const heading = useRef(null);
  const words = title.split(' ');
  const split = words.length > 1 && title.length > 11;
  const midpoint = Math.ceil(words.length / 2);

  useLayoutEffect(() => {
    const element = heading.current;
    const fit = () => {
      const lines = [...element.querySelectorAll('.project-title-line')];
      const widest = Math.max(...lines.map((line) => line.getBoundingClientRect().width));
      const current = parseFloat(getComputedStyle(element).fontSize);
      if (!widest || !current) return;
      const cap = Math.min(window.innerWidth * 0.184, 250);
      const size = Math.min(cap, (current * element.clientWidth) / widest);
      element.style.setProperty('--project-fit', `${Math.floor(size)}px`);
    };
    fit();

    let active = true;
    document.fonts?.ready.then(() => {
      if (active) fit();
    });

    // Watch width only. Fitting the letters changes the height of the heading.
    let width = element.clientWidth;
    const observer = new ResizeObserver(() => {
      if (element.clientWidth === width) return;
      width = element.clientWidth;
      fit();
    });
    observer.observe(element);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [title]);

  return (
    <h1 className="project-title t-display" aria-label={title} ref={heading}>
      <span className={`project-title-line${split ? ' project-title-desktop' : ''}`} aria-hidden="true">
        {title}
      </span>
      {split &&
        [words.slice(0, midpoint), words.slice(midpoint)].map((line) => (
          <span
            className="project-title-line project-title-mobile"
            key={line.join(' ')}
            aria-hidden="true"
          >
            {line.join(' ')}
          </span>
        ))}
    </h1>
  );
}

function ProjectLinks({ links, demo }) {
  const main = links.filter((link) => !link.secondary);
  const secondary = links.filter((link) => link.secondary);
  const external = (link, featured = false) => (
    <a
      key={link.href}
      className={featured ? 'project-primary' : 'project-text-link'}
      href={link.href}
      target="_blank"
      rel="noreferrer"
    >
      {link.label}
      {featured && <span aria-hidden="true"> ↗</span>}
    </a>
  );

  return (
    <div className="project-links">
      <div className="project-link-list" aria-label="Project links">
        {demo && (
          <button
            type="button"
            className="project-primary"
            onClick={() => {
              document.getElementById('demo')?.focus({ preventScroll: true });
              scrollTo('#demo', { duration: 0.62 });
            }}
          >
            {demo}
          </button>
        )}
        {main.map((link, index) => external(link, !demo && index === 0))}
      </div>
      {secondary.length > 0 && (
        <details className="project-extras">
          <summary>More project links</summary>
          <div className="project-link-list">{secondary.map((link) => external(link))}</div>
        </details>
      )}
    </div>
  );
}

function ProjectCover({ project }) {
  const blackout = project.slug === 'blackout';
  const [safe, setSafe] = useState(false);
  const [comparisonReady, setComparisonReady] = useState(false);
  const [comparisonError, setComparisonError] = useState(false);

  return (
    <figure className="project-evidence">
      {blackout && (
        <figcaption className="project-cue">
          <div>
            <span className="t-mono">Seat A1 / PICO emulator</span>
            <p role="status">{safe ? '1.2 m · Assistant hidden' : '1.8 m · Assistant visible'}</p>
          </div>
          {comparisonError ? (
            <p>The second capture didn’t load.</p>
          ) : (
            <button
              type="button"
              className="project-cue-toggle"
              disabled={!comparisonReady}
              onClick={() => setSafe((previous) => !previous)}
            >
              {safe ? 'Reset curtain' : 'Move curtain 60 cm'}
            </button>
          )}
        </figcaption>
      )}
      <div className="project-evidence-frame" data-curtain={blackout && safe ? 'safe' : undefined}>
        <ProjectPlate
          project={project}
          variant="cover"
          showIndex={false}
          alt={
            blackout
              ? safe
                ? ''
                : 'The assistant in red is visible next to the curtain.'
              : project.slug === 'docmin'
                ? 'Two rows of menu bar icons from the DocMin release notes.'
                : `${project.title} project screenshot`
          }
          className="project-evidence-plate"
        />
        {blackout && (
          <img
            className="project-cue-capture"
            src={safeCurtain}
            alt={safe ? 'The curtain hides the assistant. The magician remains visible.' : ''}
            aria-hidden={!safe}
            onLoad={() => setComparisonReady(true)}
            onError={() => setComparisonError(true)}
            width={1600}
            height={1000}
          />
        )}
      </div>
      {project.slug === 'docmin' && (
        <figcaption className="project-evidence-note">
          Icon styles from DocMin’s release notes
        </figcaption>
      )}
    </figure>
  );
}

export default function Project() {
  const { slug } = useParams();
  const { state } = useLocation();
  const index = projects.findIndex((project) => project.slug === slug);
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];

  useEffect(() => {
    if (!project) return undefined;
    const previous = document.title;
    document.title = `${project.title} — ${identity.name}`;
    return () => {
      document.title = previous;
    };
  }, [project]);

  if (!project) return <Navigate to="/404" replace />;

  return (
    <PageShell className="project-page">
      <article key={slug}>
        <header className="project-head gutter">
          <div className="project-crumbs">
            <Link viewTransition to="/" state={{ section: 'work', returning: true }} className="project-text-link">
              <span aria-hidden="true">← </span>{state?.from === 'world' ? 'Back to Atlas' : 'Project index'}
            </Link>
            <span className="t-mono">
              {project.status} / {project.year}
            </span>
          </div>

          <ProjectTitle title={project.title} />
          <div className="project-intro">
            <div>
              <p className="project-kicker t-mono">{project.kicker}</p>
              <p className="project-lead">{project.lead}</p>
            </div>
            <ProjectLinks links={project.links} demo={project.demo} />
          </div>
        </header>

        {project.demo ? <ProjectDemo slug={slug} /> : <ProjectCover key={slug} project={project} />}

        <div className="project-details gutter">
          <div className="project-story">
            <h2 className="t-mono">How it works</h2>
            {project.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {project.notes && (
              <details className="project-notes">
                <summary>Technical notes</summary>
                <p>{project.notes}</p>
              </details>
            )}
            {project.slug === 'blackout' && <BlackoutRehearsal />}
            {project.slug === 'earshot' && <Encoder key={slug} />}
          </div>
          <aside className="project-credit">
            <h2 className="t-mono">Project details</h2>
            <dl>
              {[['My role', project.role], ...project.highlights].map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <Link
              to="/"
              state={{ section: 'work', category: project.category }}
              className="project-text-link"
            >
              More {project.category} projects
            </Link>
          </aside>
        </div>

        <nav className="project-continue" aria-label="Next project">
          <Link to={`/work/${next.slug}`} className="gutter">
            <div>
              <p className="t-mono">Next project</p>
              <h2 className="t-display">{next.title}</h2>
            </div>
            <div className="project-next-image">
              <ProjectPlate
                project={next}
                variant="cover"
                showIndex={false}
                className="project-next-plate"
              />
            </div>
          </Link>
        </nav>
      </article>
      <Contact />
    </PageShell>
  );
}
