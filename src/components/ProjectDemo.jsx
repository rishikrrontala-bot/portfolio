import { useState, useEffect, useRef } from 'react';
import coffee from '../assets/lint-coffee.png';
import library from '../assets/lint-library.png';
import reports from '../data/lint-reports.json';
import './project-demo.css';

function Dusk() {
  return (
    <svg
      className="dusk"
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2=".18" y2="1">
          <stop stopColor="#637cca" />
          <stop offset=".42" stopColor="#c4b1dc" />
          <stop offset=".68" stopColor="#ffa380" />
          <stop offset=".86" stopColor="#ffd493" />
        </linearGradient>
        <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fff6bf" />
          <stop offset="1" stopColor="#ffb678" />
        </linearGradient>
      </defs>
      <rect width="1600" height="1000" fill="url(#sky)" />
      <circle cx="1095" cy="608" r="125" fill="url(#sun)" />
      {['#b77d99', '#936c97', '#7261a0', '#524c8e', '#333677', '#232858', '#191a43'].map((color, i) => {
        const points = Array.from({ length: 321 }, (_, j) => {
          const x = j * 5;
          const y =
            626 +
            i * 59 +
            95 * Math.sin(x * 0.003 + i * 1.56) +
            23 * Math.cos(x * 0.012 + i * 2.2) +
            9 * Math.sin(x * 0.023 - i) +
            3.2 * Math.cos(x * 0.123 + i * 2) +
            2 * Math.sin(x * 0.327 + i);
          return x + ',' + y.toFixed(1);
        }).join(' ');
        return <polygon key={color} points={points + ' 1600,1200 0,1200'} fill={color} />;
      })}
    </svg>
  );
}
const sky = <Dusk />;
const presets = [5, 15, 25, 45];
function TimerPreview() {
  const [period, setPeriod] = useState(25 * 60);
  const [left, setLeft] = useState(period);
  const [started, setStarted] = useState(false);
  const [deadline, setDeadline] = useState(null);
  const [compact, setCompact] = useState(false);
  const remaining = useRef(period * 1000);
  useEffect(() => {
    if (!deadline) return;
    const tick = () => {
      const ms = Math.max(0, deadline - Date.now());
      remaining.current = ms;
      setLeft(Math.ceil(ms / 1000));
      if (ms === 0) setDeadline(null);
    };
    tick();
    const task = setInterval(tick, 200);
    return () => clearInterval(task);
  }, [deadline]);
  function choose(minutes) {
    const seconds = minutes * 60;
    remaining.current = seconds * 1000;
    setStarted(false);
    setPeriod(seconds);
    setLeft(seconds);
    setDeadline(null);
  }
  function toggle() {
    if (deadline) {
      remaining.current = Math.max(0, deadline - Date.now());
      setLeft(Math.ceil(remaining.current / 1000));
      setDeadline(null);
    } else {
      if (!left) remaining.current = period * 1000;
      setStarted(true);
      setDeadline(Date.now() + remaining.current);
    }
  }
  function add() {
    if (period + 300 > 86400 || !left || (deadline && deadline <= Date.now())) return;
    remaining.current += 300000;
    setPeriod((n) => n + 300);
    setLeft((n) => n + 300);
    if (deadline) setDeadline(deadline + 300000);
  }
  const clock =
    left >= 3600
      ? [Math.floor(left / 3600), Math.floor((left % 3600) / 60), left % 60]
      : [Math.floor(left / 60), left % 60];
  const display = clock.map((v) => String(v).padStart(2, '0')).join(':');
  const label = deadline ? 'Pause' : !left ? 'Restart' : started ? 'Resume' : 'Start';
  return (
    <div className="timer-art demo-art">
      {sky}
      <div className="notch-lip" aria-hidden="true" />
      <div className={'island-timer' + (compact ? ' compact' : '')}>
        <button
          type="button"
          className="island-toggle"
          aria-expanded={!compact}
          aria-label={compact ? 'Expand timer' : 'Collapse timer'}
          onClick={() => setCompact(!compact)}
        >
          <span className="tiny-stopwatch" aria-hidden="true" />
          {compact ? display : 'Focus timer'}
          <svg width="17" height="10" viewBox="0 0 17 10" aria-hidden="true">
            <path d="M1 9L8.5 1.5 16 9" stroke="currentColor" strokeWidth="2" fill="none" />
          </svg>
        </button>
        <div className="island-body" inert={compact || undefined}>
          <div className={'timer-reading' + (clock.length > 2 ? ' show-hours' : '')}>
            <svg className="time-ring" viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="44" stroke="#303037" />
              <circle
                cx="50"
                cy="50"
                r="44"
                pathLength="100"
                stroke="#ffac4d"
                strokeDasharray="100"
                strokeDashoffset={100 * (1 - left / period)}
                strokeLinecap="round"
              />
              <path d="M50 27v24l14 8" stroke="#fff8ec" strokeWidth="4" strokeLinecap="round" />
            </svg>
            <span role="timer">{display}</span>
          </div>
          <div className="island-presets" role="group" aria-label="Timer length">
            {presets.map((m) => (
              <button type="button" key={m} aria-pressed={m * 60 === period} onClick={() => choose(m)}>
                {m}m
              </button>
            ))}
          </div>
          <div className="timer-actions">
            <button type="button" onClick={toggle}>
              {label}
            </button>
            <button
              type="button"
              onClick={add}
              disabled={!left || period + 300 > 86400}
              aria-label="Add 5 minutes"
            >
              +5 min
            </button>
            <button type="button" onClick={() => choose(period / 60)}>
              Reset
            </button>
          </div>
        </div>
      </div>
      <div className="demo-foot t-mono">Focus timer / Browser preview</div>
    </div>
  );
}

function ReportPreview() {
  const [index, setIndex] = useState(0);
  const report = reports[index];
  return (
    <div className="lint-art demo-art">
      <div className="lint-sheet">
        <div className="lint-output">
          <div className="lint-command">
            <b aria-hidden="true">$</b> slop-lint {index ? 'plain' : 'sloppy'}.html
          </div>
          <div className="lint-count" role="status">
            {report.rules.length} {report.rules.length === 1 ? 'match' : 'matches'}
          </div>
          <p>
            Slop score <strong>{report.score}/100</strong>
          </p>
          <ul>
            {report.rules.slice(0, 4).map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
          {report.rules.length > 4 && <p>+ {report.rules.length - 4} more</p>}
          {!report.rules.length && <p>No supported patterns found.</p>}
          <div className="lint-choice" role="group" aria-label="Sample report">
            {reports.map(({ title }, i) => (
              <button type="button" key={title} aria-pressed={index === i} onClick={() => setIndex(i)}>
                {title}
              </button>
            ))}
          </div>
        </div>
        <img
          src={index ? library : coffee}
          alt={
            index
              ? 'The library page with no annotations.'
              : 'The coffee ad with repeated buttons, italic type and other matches outlined in red.'
          }
        />
      </div>
      <div className="demo-foot t-mono">Saved reports / Two test pages</div>
    </div>
  );
}

export function ProjectDemo({ slug }) {
  const timer = slug === 'dynamic-island';
  return (
    <figure
      id="demo"
      tabIndex={-1}
      aria-label={timer ? 'Browser preview of the focus timer' : 'Compare two saved linter runs'}
      className="project-evidence project-demo"
    >
      {timer ? <TimerPreview /> : <ReportPreview />}
      <figcaption className="demo-caption gutter">
        {timer
          ? 'Pick a duration, press Start and collapse the timer. Leaving this page resets the preview.'
          : 'Switch between the two sample pages. The score counts design patterns and can’t identify who made a page.'}
        {!timer && (
          <details>
            <summary>All 13 matches on the coffee ad</summary>
            <ol>
              {reports[0].rules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ol>
          </details>
        )}
      </figcaption>
    </figure>
  );
}
