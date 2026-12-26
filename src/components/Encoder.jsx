import { useId, useState } from 'react';
import { frame } from '../lib/tones';
import '../pages/project.css';

const INITIAL_MESSAGE = 'Hello from NJ';
const FREQUENCIES = { low: 1500, high: 3625 };

export default function Encoder() {
  const [message, setMessage] = useState(INITIAL_MESSAGE);
  const id = useId();
  const tones = frame(message);

  return (
    <div className="earshot-encoder">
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
                '--position': (frequency - FREQUENCIES.low) / (FREQUENCIES.high - FREQUENCIES.low),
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
        {tones.length ? `${tones.length} tones / ${tones.length * 32} ms` : 'The chart is empty'}
      </p>
    </div>
  );
}
