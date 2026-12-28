import { useEffect, useRef, useState } from 'react';
import { identity, projects } from '../data/site';
import { useMediaQuery } from '../lib/hooks';
import blackoutCover from '../assets/work/blackout.jpg';
import snowballCover from '../assets/work/snowball-siege.jpg';
import elsewhenCover from '../assets/work/elsewhen.jpg';
import './name-lens.css';

const captures = Object.entries({
  blackout: blackoutCover,
  'snowball-siege': snowballCover,
  elsewhen: elsewhenCover,
}).map(([slug, cover]) => ({
  cover,
  title: projects.find((project) => project.slug === slug).title,
}));

export default function NameLens({ available, still }) {
  const heading = useRef(null);
  const [selection, select] = useState(-1);
  const canHover = useMediaQuery('(any-hover: hover) and (any-pointer: fine)');
  const forcedColors = useMediaQuery('(forced-colors: active)');
  const interactive = available && !forcedColors;
  const picked = interactive && selection >= 0;
  const capture = captures[picked ? selection : 0];
  const next = selection + 1 < captures.length ? selection + 1 : -1;
  const action = picked
    ? next >= 0
      ? 'Preview ' + captures[next].title
      : 'Hide project images'
    : 'Reveal project images in the name';

  useEffect(() => {
    const node = heading.current;
    const clear = () => node.removeAttribute('data-follow');
    if (!interactive || !canHover || still || picked) {
      clear();
      return undefined;
    }
    // Scrolling the heading under a stationary cursor must not activate it.
    window.addEventListener('scroll', clear, { passive: true });
    window.addEventListener('blur', clear);
    return () => {
      clear();
      window.removeEventListener('scroll', clear);
      window.removeEventListener('blur', clear);
    };
  }, [interactive, canHover, still, picked]);

  function move(event) {
    if (
      !interactive ||
      !canHover ||
      still ||
      picked ||
      event.pointerType !== 'mouse' ||
      event.buttons
    )
      return;
    const node = event.currentTarget;
    const box = node.getBoundingClientRect();
    node.style.setProperty(
      '--pointer-lens-x',
      `${((event.clientX - box.left) / box.width) * 100}%`,
    );
    node.style.setProperty(
      '--pointer-lens-y',
      `${((event.clientY - box.top) / box.height) * 100}%`,
    );
    node.setAttribute('data-follow', '');
  }

  return (
    <div className="name-lens">
      <div data-hero-meta className="hero-discipline name-lens-meta">
        <p className="t-mono max-w-[30ch]">{identity.discipline}</p>
        {interactive && (
          <button
            type="button"
            className="t-mono name-lens-toggle"
            aria-label={action}
            onClick={() => select(next)}
          >
            <svg viewBox="0 0 17 17" width="17" height="17" fill="none" aria-hidden="true">
              <ellipse cx="8.5" cy="8.5" rx="5.6" ry="7.4" transform="rotate(36 8.5 8.5)" />
              <ellipse cx="8.5" cy="8.5" rx="5.6" ry="7.4" transform="rotate(-36 8.5 8.5)" />
            </svg>
            <span>{picked ? capture.title : 'Reveal projects'}</span>
          </button>
        )}
        <span className="sr-only" role="status">
          {picked ? 'Showing ' + capture.title + ' in the name' : ''}
        </span>
      </div>
      <h1
        ref={heading}
        className="t-display name-lens-title"
        aria-label={identity.name}
        data-preview={picked ? capture.title : undefined}
        data-still={still ? '' : undefined}
        onPointerMove={move}
        onPointerLeave={(event) => event.currentTarget.removeAttribute('data-follow')}
      >
        {identity.headline.map((word) => (
          <span key={word} className="line-mask">
            <span data-hero-word className="word">
              <span className="name-lens-lettering">{word}</span>
            </span>
          </span>
        ))}
        {interactive && (
          <>
            <span
              className="name-lens-image"
              aria-hidden="true"
              style={{ '--lens-cover': `url("${capture.cover}")` }}
            >
              {identity.headline.map((word) => (
                <span key={word}>{word}</span>
              ))}
            </span>
            <span className="name-lens-rim" aria-hidden="true" />
          </>
        )}
      </h1>
    </div>
  );
}
