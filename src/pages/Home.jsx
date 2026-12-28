import { Link, useOutletContext } from 'react-router-dom';
import Hero from '../components/Hero';
import IslandPreview from '../components/IslandPreview';
import WorkIndex from '../components/WorkIndex';
import WorldGrid from '../components/WorldGrid';
import About from '../components/About';
import Contact from '../components/Contact';
import PageShell from '../components/PageShell';
import { projects } from '../data/site';

const island = projects.find((project) => project.slug === 'dynamic-island');

export default function Home() {
  const phase = useOutletContext();
  return (
    <PageShell>
      <Hero phase={phase} />
      <section id="feature" className="gutter island-feature" aria-labelledby="feature-title">
        <div className="feature-copy">
          <p className="t-mono">{island.kicker}</p>
          <h2 id="feature-title" className="t-display">{island.title}</h2>
          <p className="feature-intro">
            My music sits on the left. On the right, I can check Claude Code and Codex
            without switching windows.
          </p>
          <div className="feature-actions">
            <a href={island.links[0].href} target="_blank" rel="noreferrer">
              {island.links[0].label}
            </a>
            <Link id="feature-link" to={'/work/' + island.slug}>How I built it</Link>
          </div>
        </div>
        <IslandPreview />
      </section>
      <WorkIndex />
      <WorldGrid />
      <About />
      <Contact />
    </PageShell>
  );
}
