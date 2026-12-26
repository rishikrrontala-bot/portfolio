import { useState, useId } from 'react';
import { Link } from 'react-router-dom';
import { sightlines } from '../lib/sightlines';
import { manifesto } from '../data/site';

function Stage({ cue, views }) {
  const id = useId();
  const curtain = 300 + cue * 5.6;
  const x = (u) => 300 + 56 * u,
    y = (d) => 145 + 21 * d;
  return (
    <svg viewBox="0 0 600 432" className="stage-plan" aria-hidden="true">
      <defs>
        <linearGradient id={id + '-red'} x1="0" x2="1">
          <stop stopColor="#812919" />
          <stop offset=".45" stopColor="#fe6134" />
          <stop offset="1" stopColor="#88230b" />
        </linearGradient>
        <pattern id={id + '-pleat'} width="12" height="25" patternUnits="userSpaceOnUse">
          <rect width="12" height="25" fill={'url(#' + id + '-red)'} />
        </pattern>
        <g id={id + '-seat'}>
          <rect x="-16.5" y="-11" width="33" height="23" rx="5" fill="#211d19" stroke="currentColor" />
          <path d="M-17 2v8q0 5 5 5h24q5 0 5-5v-8" fill="none" stroke="currentColor" strokeWidth="2.5" />
        </g>
      </defs>
      <g fill="none" stroke="#f7e4c0" strokeOpacity=".25">
        <path d="M30 144V36Q284 -15 570 36V144M30 153L8 282M570 153L592 282" />
        <path d="M30 144H570M15 286H585" strokeDasharray="2 5" />
      </g>
      <g className="ray-field" strokeWidth="1">
        {views.map((s) => (
          <g key={s.id}>
            <path
              d={
                'M' +
                x(s.x) +
                ' ' +
                y(s.depth) +
                'L' +
                x(s.assistant / 10) +
                ' 145' +
                (s.exposed ? 'L' + x(3.9) + ' 61' : '')
              }
              stroke={s.exposed ? '#ff6737' : '#f39265'}
              opacity={s.exposed ? 0.98 : 0.105}
              fill="none"
              strokeWidth={s.exposed ? 2.2 : 1}
            />
            <path
              d={
                'M' +
                x(s.x) +
                ' ' +
                y(s.depth) +
                'L' +
                x(s.magician / 10) +
                ' 145' +
                (s.blocked ? '' : 'L' + x(0.3) + ' 103')
              }
              stroke={s.blocked ? '#ff6737' : '#f3dfbf'}
              opacity={s.blocked ? 1 : 0.2}
              fill="none"
              strokeWidth={s.blocked ? 2.2 : 0.85}
            />
          </g>
        ))}
      </g>
      <g fill="#f4ede2" fontSize="15" letterSpacing="1.1" fontFamily="JetBrains Mono,monospace">
        <text x="274" y="108" textAnchor="end">
          Magician
        </text>
        <text x="509" y="66" textAnchor="end">
          Assistant
        </text>
        <circle cx="300" cy="103" r="11" fill="#f3dbb1" />
        <circle cx={x(4.2)} cy="61" r="11" fill="#ff7245" />
        <rect x={curtain} y="136" width={570 - curtain} height="17" fill={'url(#' + id + '-pleat)'} />
        <path d={'M' + curtain + ' 134v21'} stroke="#ffc4a8" strokeWidth="2.8" />
        {views.map((s, i) => {
          const fault = s.exposed || s.blocked;
          return (
            <g
              key={s.id}
              transform={'translate(' + x(s.x) + ' ' + y(s.depth) + ')'}
              color={fault ? '#ff7245' : '#968979'}
            >
              {i % 9 === 0 && (
                <text x="-35" y="6" textAnchor="end" fill="#ada298">
                  {s.id[0]}
                </text>
              )}
              <use href={'#' + id + '-seat'} />
              <text textAnchor="middle" y="5" fill={fault ? '#ff9a79' : '#eee2d2'} fontSize="14">
                {fault ? '×' : s.id[1]}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

export default function Manifesto() {
  const [cue, setCue] = useState(18);
  const views = sightlines(cue);
  const exposed = views.filter((s) => s.exposed).length;
  const count = views.filter((s) => s.blocked || s.exposed).length;
  const result =
    count === 0
      ? 'All 27 seats pass. The assistant is hidden.'
      : count +
        (count === 1 ? ' seat ' : ' seats ') +
        (exposed
          ? 'can see the assistant.'
          : (count === 1 ? 'loses' : 'lose') + ' sight of part of the magician.');
  return (
    <section id="feature" className="gutter rehearsal" aria-labelledby="feature-title">
      <div className="stage-copy">
        <p className="t-mono">BLACKOUT &nbsp; / &nbsp; Interactive rehearsal</p>
        <h2 id="feature-title" className="t-display">
          {manifesto}
        </h2>
        <p className="stage-tip">
          Move the curtain until all 27 seats can see the magician and nobody can see the assistant.
        </p>
        <Link id="feature-link" to="/work/blackout" state={{ from: 'feature' }}>
          Inside BLACKOUT <span aria-hidden="true">↗</span>
        </Link>
      </div>
      <div className="stage-console">
        <Stage cue={cue} views={views} />
        <div className="stage-state">
          <span role="status">{result}</span>
          <output htmlFor="curtain">{(cue / 10).toFixed(1)} m</output>
        </div>
        <input
          type="range"
          id="curtain"
          aria-label="Curtain position"
          min={4}
          max={20}
          step={1}
          value={cue}
          aria-valuetext={(cue / 10).toFixed(1) + ' meters'}
          onChange={(e) => setCue(Number(e.target.value))}
        />
        <div className="stage-controls">
          <span className="t-mono">Curtain position</span>
          <button type="button" onClick={() => setCue(count ? 12 : 18)}>
            {count ? 'Find a safe cue' : 'Reset curtain'}
          </button>
        </div>
      </div>
    </section>
  );
}
