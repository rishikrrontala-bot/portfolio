import { useState, useEffect, useRef, useMemo } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { ScrollTrigger } from './lib/gsap';
import { useSmoothScroll, useViewportUnit, scrollTo } from './lib/hooks';
import { Artwork } from './lib/artwork';
import Preloader from './components/Preloader';
import Nav from './components/Nav';
import InkCursor from './components/InkCursor';
import { Grain } from './components/Atmosphere';
import Home from './pages/Home';
import Project from './pages/Project';
import NotFound from './pages/NotFound';

export default function App() {
  const location = useLocation();
  const [phase, setPhase] = useState(() => (location.pathname === '/' ? 'gate' : 'inside'));
  const [paused, setPaused] = useState(false);
  const [skip, setSkip] = useState(false);
  const entered = phase === 'inside' || location.pathname !== '/';
  const first = useRef(true);
  useViewportUnit();
  useSmoothScroll(entered);
  const art = useMemo(() => ({ paused, toggle: () => setPaused((v) => !v) }), [paused]);

  useEffect(() => {
    if (!entered) return;
    if (first.current && phase === 'inside' && location.pathname === '/') {
      first.current = false;
      const dest = document.querySelector(skip ? '#work' : '#top h1');
      if (dest) {
        dest.setAttribute('tabindex', '-1');
        dest.focus({ preventScroll: true });
        if (skip) scrollTo('#work', { immediate: true });
      }
    } else first.current = false;
    const id = setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => clearTimeout(id);
  }, [entered, skip, phase, location.pathname]);

  return (
    <Artwork.Provider value={art}>
      <Grain />
      <InkCursor />
      {entered && <Nav />}
      <div style={{ display: 'contents' }} inert={!entered || undefined} id="page-content">
        <AnimatePresence mode="wait" initial={false}>
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Home ready={phase !== 'gate'} />} />
            <Route path="/work/:slug" element={<Project />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AnimatePresence>
      </div>
      {!entered && (
        <Preloader
          onReveal={() => setPhase('opening')}
          onEnter={(work) => {
            setSkip(work);
            setPhase('inside');
          }}
        />
      )}
    </Artwork.Provider>
  );
}
