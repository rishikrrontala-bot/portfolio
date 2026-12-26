import { useEffect, useRef, useState } from 'react';
import { identity } from '../data/site';
import Filaments from './Filaments';
import { useArtwork } from '../lib/artwork';
import { useLocalTime, scrollTo } from '../lib/hooks';
export default function Contact() {
  const { paused } = useArtwork();
  const [status, setStatus] = useState('Copy email');
  const time = useLocalTime(identity.timezone);
  const reset = useRef(0);
  useEffect(() => () => clearTimeout(reset.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(identity.email);
      setStatus('Copied');
    } catch {
      const range = document.createRange();
      range.selectNodeContents(document.querySelector('#contact-address'));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      setStatus('Email selected. Copy it now.');
    }
    clearTimeout(reset.current);
    reset.current = setTimeout(() => setStatus('Copy email'), 3200);
  }
  return (
    <footer className="gutter signoff" id="contact">
      <Filaments variant="footer" paused={paused} />
      <div className="signoff-in">
        <div className="signoff-label">
          <span className="t-mono">Contact</span>
        </div>
        <h2 className="t-display">Say hello.</h2>
        <p>{identity.availability}</p>
        <div className="address">
          <a id="contact-address" href={'mailto:' + identity.email}>
            {identity.email}
          </a>
          <button type="button" onClick={copy} aria-live="polite">
            {status}
          </button>
        </div>
        <div className="elsewhere">
          {identity.socials.map(({ href, label }) => (
            <a key={href} target="_blank" rel="noreferrer" href={href}>
              {label} ↗
            </a>
          ))}
        </div>
      </div>
      <div className="credits t-mono">
        <p>Built by {identity.name}</p>
        <span>
          {identity.location} &nbsp; {time}
        </span>
        <button type="button" onClick={() => scrollTo('body')}>
          Back to top ↑
        </button>
      </div>
    </footer>
  );
}
