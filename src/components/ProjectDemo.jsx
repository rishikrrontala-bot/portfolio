import { useState } from 'react';
import IslandPreview from './IslandPreview';
import coffee from '../assets/lint-coffee.png';
import library from '../assets/lint-library.png';
import reports from '../data/lint-reports.json';
import './project-demo.css';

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
      aria-label={timer ? 'Dynamic Island for Mac, with a browser timer' : 'Compare two saved linter runs'}
      className="project-evidence project-demo"
    >
      {timer ? <IslandPreview /> : <ReportPreview />}
      <figcaption className="demo-caption gutter">
        {timer
          ? 'These are my Mac app’s SwiftUI views with sample data. Choose Focus timer to try the countdown in your browser.'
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
