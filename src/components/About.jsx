import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { about } from '../data/site';
import Encoder from './Encoder';
import { Reveal } from './Reveal';

// The same family of ink lines from the entrance traces the missed eight minutes.
function Eight() {
  const ref = useRef(null);
  useEffect(() => {
    const svg = ref.current;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          svg.classList.add('drawn');
          observer.disconnect();
        }
      },
      { threshold: 0.16 },
    );
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);
  return (
    <svg className="eight" ref={ref} viewBox="0 0 320 380" fill="none" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => {
        const t = i / 35;
        const d =
          'M162 179 C ' +
          (23 - t * 26) +
          ' ' +
          (93 - t * 69) +
          ' ' +
          (171 + 156 * t) +
          ' ' +
          (-22 + 38 * t) +
          ' ' +
          (199 + 55 * t) +
          ' ' +
          (67 + 28 * t) +
          ' S ' +
          (48 - 31 * t) +
          ' ' +
          (266 + 121 * t) +
          ' ' +
          (132 + 37 * t) +
          ' ' +
          (317 - 14 * t) +
          ' C ' +
          (284 + t * 17) +
          ' ' +
          (364 - 52 * t) +
          ' ' +
          (210 + t * 43) +
          ' ' +
          (217 - t * 34) +
          ' 162 179';
        return (
          <path
            key={i}
            pathLength="1"
            style={{ '--delay': i * 10 + 'ms' }}
            d={d}
            strokeWidth={i % 7 === 0 ? 1.8 : 0.94}
            opacity={0.44 + t * 0.54}
          />
        );
      })}
    </svg>
  );
}
export default function About() {
  return (
    <section id="about" className="gutter biography" aria-labelledby="bio-title">
      <p className="t-mono">{about.kicker}</p>
      <div id="bio-title">
        <Reveal as="h2" lines={about.title} className="t-display" />
        <Eight />
      </div>
      <div className="about-grid">
        <div className="bio-copy">
          {about.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <Link id="about-earshot" to="/work/earshot" state={{ from: 'about' }}>
            How Earshot works <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <Encoder />
      </div>
    </section>
  );
}
