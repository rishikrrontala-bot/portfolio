import { useId, useMemo, useRef, useState } from 'react';
import { signalPrintPaths } from '../lib/signal-print';
import { frame } from '../lib/tones';
import '../pages/project.css';
import './signal-print.css';

const INITIAL_MESSAGE = 'Hello from NJ';
const FREQUENCIES = { low: 1500, high: 3625 };

function SignalPrint({ message, tones, printRef }) {
  const paths = useMemo(() => signalPrintPaths(tones), [tones]);
  // Remove control characters that have no representation in an XML 1.0 file.
  // eslint-disable-next-line no-control-regex
  const caption = message.replace(/[\u0000-\u001f\ud800-\udfff\ufffe\uffff]/gu, '\ufffd');
  const captionSize = Math.min(27, 430 / Math.max(1, Array.from(caption).length));
  return (
    <svg
      className="earshot-print"
      ref={printRef}
      viewBox="0 0 640 640"
      role="img"
      aria-label={tones.length ? 'Drawing made from the tones in your message' : 'Empty print'}
    >
      <rect width="640" height="640" fill="#f4ecdc" />
      <g fill="#2b211b" fontFamily="monospace" fontSize="16" letterSpacing="1.5">
        <text x="28" y="42">
          EARSHOT
        </text>
        <text x="612" y="42" textAnchor="end">
          RISHIK RONTALA
        </text>
        {tones.length ? (
          <>
            <text x="28" y="602" fontSize={captionSize}>
              {caption}
            </text>
            <text x="612" y="602" textAnchor="end">
              {tones.length * 32} MS
            </text>
          </>
        ) : (
          <text x="320" y="325" textAnchor="middle">
            TYPE A MESSAGE TO DRAW
          </text>
        )}
      </g>
      <path d="M28 62H612M28 570H612" stroke="#473128" opacity=".25" />
      <g transform="translate(320 315) scale(.78)" fill="none" strokeWidth="1.18">
        {paths.map(({ d, ink, opacity }, index) => (
          <path key={index} d={d} stroke={ink} opacity={opacity} />
        ))}
      </g>
    </svg>
  );
}

export default function Encoder() {
  const [message, setMessage] = useState(INITIAL_MESSAGE);
  const id = useId();
  const printRef = useRef(null);
  const tones = useMemo(() => frame(message), [message]);

  function savePrint() {
    if (!tones.length || !printRef.current) return;
    const source = new XMLSerializer().serializeToString(printRef.current);
    const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Earshot-print.svg';
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  return (
    <div className="earshot-encoder">
      <div className="earshot-studio">
        <div className="earshot-instrument">
          <div className="earshot-heading">
            <h3>Text to tones</h3>
            <span className="t-mono">Silent preview</span>
          </div>
          <div className="earshot-spectrogram" aria-hidden="true">
            <div className="earshot-frequencies t-mono">
              <span>{FREQUENCIES.high} Hz</span>
              <span>{FREQUENCIES.low} Hz</span>
            </div>
            <div className="earshot-plot">
              {tones.map((frequency, index) => (
                <i
                  key={index}
                  data-part={index < 3 || index >= tones.length - 3 ? 'frame' : 'message'}
                  style={{
                    '--position':
                      (frequency - FREQUENCIES.low) / (FREQUENCIES.high - FREQUENCIES.low),
                  }}
                />
              ))}
            </div>
          </div>
          <div className="earshot-legend t-mono" aria-hidden="true">
            <span>Framing + checksum</span>
            <span>Message</span>
          </div>
          <label htmlFor={id}>Type a short message</label>
          <div className="earshot-input">
            <input
              id={id}
              value={message}
              maxLength={30}
              placeholder="Try a word…"
              onChange={(event) => setMessage(event.target.value)}
            />
            <button type="button" onClick={() => setMessage(INITIAL_MESSAGE)}>
              Reset
            </button>
          </div>
          <p className="earshot-status t-mono" role="status">
            {tones.length
              ? `${tones.length} tones / ${tones.length * 32} ms`
              : 'The chart is empty'}
          </p>
        </div>
        <figure className="earshot-print-figure">
          <SignalPrint message={message} tones={tones} printRef={printRef} />
          <figcaption>
            <span>Drawn from your tones.</span>
            <button type="button" onClick={savePrint} disabled={!tones.length}>
              Save print
            </button>
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
