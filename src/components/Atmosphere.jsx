/* Film grain, generated once as an SVG turbulence tile — no image request. */
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.86' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E")`;

export function Grain() {
  return (
    <>
      <div className="grain" style={{ '--grain-url': GRAIN }} aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />
    </>
  );
}
