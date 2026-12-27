import { useMemo, useState } from 'react';
import blackoutCover from '../assets/work/blackout.jpg';
import islandCover from '../assets/work/dynamic-island.jpg';
import lintCover from '../assets/work/slop-lint.jpg';
import docminCover from '../assets/work/docmin.jpg';
import snowballCover from '../assets/work/snowball-siege.jpg';
import anxietyCover from '../assets/work/anxiety-guide.jpg';
import baselineCover from '../assets/work/baseline.jpg';
import earshotCover from '../assets/work/earshot.jpg';
import elsewhenCover from '../assets/work/elsewhen.jpg';
import explainCover from '../assets/work/explain-it-back.jpg';
import habitatCover from '../assets/work/habitat-pulse.jpg';
import hooklineCover from '../assets/work/hookline.jpg';
import inItsPlaceCover from '../assets/work/in-its-place.jpg';
import leaseleakCover from '../assets/work/leaseleak.jpg';
import loopRoomCover from '../assets/work/loop-room.jpg';
import offcutCover from '../assets/work/offcut.jpg';
import patchlineCover from '../assets/work/patchline.jpg';
import returnlineCover from '../assets/work/returnline.jpg';
import runofflabCover from '../assets/work/runofflab.jpg';
import saksiCover from '../assets/work/saksi.jpg';
import scentShelfCover from '../assets/work/scent-shelf.jpg';
import setRoomCover from '../assets/work/set-room.jpg';
import sightlineCover from '../assets/work/sightline.jpg';
import stillwarmCover from '../assets/work/stillwarm.jpg';
import submitlineCover from '../assets/work/submitline.jpg';
import withheldCover from '../assets/work/withheld.jpg';

/* A 1600×1000 (8:5) capture from each project or its labeled browser preview. The list, map and gallery share the same source files. A
   project without one falls through to the generated plate below. Native SwiftUI previews
   use labeled sample data.
   `npm test` checks every key here is a real slug with a file behind it. */
const covers = {
  blackout: blackoutCover,
  'dynamic-island': islandCover,
  'slop-lint': lintCover,
  docmin: docminCover,
  'snowball-siege': snowballCover,
  saksi: saksiCover,
  elsewhen: elsewhenCover,
  runofflab: runofflabCover,
  patchline: patchlineCover,
  'set-room': setRoomCover,
  offcut: offcutCover,
  returnline: returnlineCover,
  submitline: submitlineCover,
  withheld: withheldCover,
  sightline: sightlineCover,
  'in-its-place': inItsPlaceCover,
  stillwarm: stillwarmCover,
  'scent-shelf': scentShelfCover,
  'anxiety-guide': anxietyCover,
  earshot: earshotCover,
  leaseleak: leaseleakCover,
  'habitat-pulse': habitatCover,
  hookline: hooklineCover,
  'loop-room': loopRoomCover,
  baseline: baselineCover,
  'explain-it-back': explainCover,
};

/* Deterministic pseudo-random from a string, so a project's artwork is stable
   across reloads but unique per slug. No image assets, nothing to download. */
function seeded(slug) {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i += 1) {
    h ^= slug.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Use the generated plate when a capture is missing or fails to decode.
export default function ProjectPlate({
  project,
  className = '',
  showIndex = true,
  variant = 'cover',
  alt = '',
}) {
  const [failedSrc, setFailedSrc] = useState('');
  const cover =
    variant === 'cover' && covers[project.slug] !== failedSrc ? covers[project.slug] : undefined;

  const { rings, ground } = useMemo(() => {
    if (cover) return { rings: [], ground: '' };
    const rnd = seeded(project.slug);
    const h = project.hue ?? 18;

    /* The silhouette itself is seeded, not just the wobble: two harmonic
       orders, a squash, a rotation and a centre that walks outward as the
       rings widen. Without this every project is the same object recoloured,
       which reads as a rendering bug once several sit in one grid. */
    const m1 = 2 + Math.floor(rnd() * 3); //  2–4 major lobes
    const m2 = 5 + Math.floor(rnd() * 4); //  5–8 minor lobes
    const squash = 0.72 + rnd() * 0.34;
    const rot = rnd() * Math.PI * 2;
    const driftA = rnd() * Math.PI * 2;
    const drift = 3 + rnd() * 8;
    const count = 14 + Math.floor(rnd() * 6);

    const list = [];
    for (let i = 0; i < count; i += 1) {
      const t = i / (count - 1);
      const r = 8 + t * 42;
      const wob = 1.4 + rnd() * 5.2;
      const phase = rnd() * Math.PI * 2;
      // Rings walk off-centre as they widen — a contour map of a slope
      // rather than a target.
      const cx = 50 + Math.cos(driftA) * drift * t;
      const cy = 50 + Math.sin(driftA) * drift * t;
      const pts = [];
      const steps = 84;
      for (let s = 0; s <= steps; s += 1) {
        const a = (s / steps) * Math.PI * 2 + rot;
        const rr =
          r + Math.sin(a * m1 + phase) * wob * (0.4 + t) + Math.cos(a * m2 - phase * 1.7) * wob * 0.34;
        pts.push(`${(cx + Math.cos(a) * rr).toFixed(2)},${(cy + Math.sin(a) * rr * squash).toFixed(2)}`);
      }
      list.push({
        d: `M${pts.join('L')}Z`,
        o: 0.16 + (1 - t) * 0.55,
        w: 0.22 + (1 - t) * 0.42,
      });
    }
    return {
      rings: list,
      ground: `radial-gradient(72% 68% at 34% 26%, hsl(${h} 62% 52%) 0%, hsl(${h} 58% 38%) 38%, hsl(${h} 40% 16%) 72%, #141311 100%)`,
    };
  }, [project.slug, project.hue, cover]);

  return (
    <div
      className={`relative overflow-hidden bg-ink ${className}`}
      style={cover ? undefined : { background: ground }}
      aria-hidden={alt && cover ? undefined : true}
    >
      {cover ? (
        <img
          src={cover}
          alt={alt}
          onError={() => setFailedSrc(cover)}
          loading={alt ? 'eager' : 'lazy'}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          style={project.slug === 'dynamic-island' ? {objectPosition: 'center top'} : undefined}
        />
      ) : (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
        >
          <g fill="none" stroke="#F4F1EA">
            {rings.map((r, i) => (
              <path key={i} d={r.d} strokeOpacity={r.o} strokeWidth={r.w} />
            ))}
          </g>
        </svg>
      )}

      {showIndex && (
        <span
          className={`t-display absolute bottom-[6%] left-[6%] ${
            cover ? 'rounded-[2px] bg-ink/70 px-2 text-bone' : 'text-bone/85'
          }`}
          style={{ fontSize: 'clamp(28px, 4.4vw, 64px)', lineHeight: 1 }}
        >
          {project.index}
        </span>
      )}
      {showIndex && (
        <span
          className={`t-mono absolute right-[6%] top-[7%] ${
            cover ? 'rounded-[2px] bg-ink/70 px-2 py-1 text-bone' : 'text-bone/70'
          }`}
        >
          {project.year}
        </span>
      )}
    </div>
  );
}
