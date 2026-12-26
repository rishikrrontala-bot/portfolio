import { Link } from 'react-router-dom';
import PageShell from '../components/PageShell';
import { Reveal } from '../components/Reveal';

export default function NotFound() {
  return (
    <PageShell>
      <section
        className="gutter flex flex-col justify-center"
        style={{ minHeight: 'calc(var(--vh, 1vh) * 100)' }}
      >
        <p className="t-mono mb-8 text-ash">Error / 404</p>
        <Reveal
          as="h1"
          lines={['Nothing', 'filed here']}
          className="t-display"
          style={{ fontSize: 'clamp(48px, 13vw, 200px)' }}
          trigger="mount"
          delay={0.5}
        />
        <p className="t-body mt-8 max-w-[46ch]">I couldn’t find this page. Try the project index.</p>
        <Link
          to="/"
          state={{ section: 'work' }}
          className="t-mono mt-10 inline-block w-max border-b border-terra pb-1 text-terra-deep"
        >
          Back to index
        </Link>
      </section>
    </PageShell>
  );
}
