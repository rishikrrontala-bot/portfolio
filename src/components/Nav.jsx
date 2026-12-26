import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { lockScroll, scrollTo, useLocalTime, useReducedMotion } from '../lib/hooks';
import { identity, nav, projects } from '../data/site';
import { Mark, MotionToggle } from './Mark';
import Filaments from './Filaments';
import { useArtwork } from '../lib/artwork';

export default function Nav() {
  const { paused } = useArtwork();
  const reduced = useReducedMotion();
  const location = useLocation();
  const navigate = useNavigate();
  const time = useLocalTime(identity.timezone);
  const dlg = useRef(null),
    bar = useRef(null);
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(false);
  const close = () => {
    dlg.current?.close();
    setOpen(false);
    lockScroll(false);
  };
  useEffect(() => {
    const menu = dlg.current;
    const sync = () => {
      const b = bar.current;
      if (!b) return;
      const dark = ['world', 'contact', 'feature'].some((key) => {
        const box = document.getElementById(key)?.getBoundingClientRect();
        return box && box.top < 37 && box.bottom > 37;
      });
      b.classList.toggle('ink-bar', dark);
      b.classList.toggle('scrolled', window.scrollY > 65);
    };
    sync();
    const timeout = setTimeout(sync, 650);
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      if (menu?.open) {
        menu.close();
        lockScroll(false);
      }
    };
  }, [location.pathname]);
  function go(hash) {
    if (dlg.current.open) close();
    const section = hash.slice(1);
    if (location.pathname !== '/') {
      navigate('/', { state: { section } });
      return;
    }
    const el = document.getElementById(section);
    if (el) {
      el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: true });
    }
    scrollTo(hash, { immediate: reduced, duration: 0.92 });
  }
  return (
    <>
      <header className="field-bar gutter" ref={bar}>
        <button
          type="button"
          className="t-mono credit"
          onClick={() => go('#top')}
          aria-label="Rishik Rontala, back to home"
        >
          <Mark />
          {identity.name}
        </button>
        <div className="field-time t-mono">
          <span>{identity.location}</span>
          <span>{time}</span>
        </div>
        <div className="bar-actions">
          <MotionToggle />
          <button
            className="t-mono menu-open"
            type="button"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-label="Open menu"
            onClick={() => {
              lockScroll(true);
              dlg.current.showModal();
              setOpen(true);
            }}
          >
            <i aria-hidden="true" />
            Menu
          </button>
        </div>
      </header>
      <dialog
        ref={dlg}
        aria-label="Site menu"
        className="field-menu"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClose={() => setOpen(false)}
      >
        {open && (
          <div className="menu-graphic" style={{ '--turn': selected * 41 + 'deg' }}>
            <Filaments paused={paused} />
          </div>
        )}
        <div className="menu-inside gutter">
          <div className="gate-bar">
            <span className="credit t-mono">
              <Mark />
              {identity.name}
            </span>
            <button type="button" className="menu-open t-mono" aria-label="Close menu" onClick={close}>
              <i aria-hidden="true" />
              Close
            </button>
          </div>
          <nav aria-label="Main navigation">
            {nav.map((item, i) => (
              <div key={item.label} className="menu-slot">
                <button
                  type="button"
                  className="t-display"
                  style={{ '--n': i }}
                  onFocus={() => setSelected(i)}
                  onPointerEnter={() => setSelected(i)}
                  onClick={() => go(item.hash)}
                >
                  {item.label}
                  {item.hash === '#work' && <sup className="t-mono">{projects.length}</sup>}
                </button>
              </div>
            ))}
          </nav>
          <div className="menu-footer">
            <a href={'mailto:' + identity.email}>{identity.email}</a>
            <MotionToggle />
          </div>
        </div>
      </dialog>
    </>
  );
}
