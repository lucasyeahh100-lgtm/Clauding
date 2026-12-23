/** A string of lights along the very top of the window. */
const COL = ['#ffd27a', '#ff5a5f', '#7ee0a8', '#8dbdff', '#fff1d0'];
export function Lights() {
  const span = 120, n = 22; let d = 'M0 0'; const b: [number, number, number, string][] = [];
  for (let i = 0; i < n; i++) { const x = i * span, dip = 15 + (i % 3) * 3; d += `Q${x + span / 2} ${dip * 2} ${x + span} 0`; for (let k = 1; k < 5; k++) { const t = k / 5; b.push([x + span * t, 2 * (1 - t) * t * dip * 2, (t - 0.5) * 24, COL[(i * 4 + k) % 5]]); } }
  return <div className="lights" aria-hidden="true"><svg width={n * span} height="58" viewBox={`0 0 ${n * span} 58`}><defs>{COL.map((c, i) => <radialGradient key={i} id={`lg${i}`}><stop stopColor={c} stopOpacity=".6" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient>)}</defs><path d={d} fill="none" stroke="#0a142f" strokeWidth="2" />
    {b.map(([x, y, a, c], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}><g className="bulb" style={{ animationDelay: `${(i % 5) * -0.48}s` }}><circle cy="10" r="15" fill={`url(#lg${COL.indexOf(c)})`} /><path d="M-2.600 4C-5 8-3.500 13 0 14.500 3.500 13 5 8 2.600 4Z" fill={c} /><path d="M-1.200 6.500C-2 8.500-1.700 10-1 11" stroke="#fff" strokeOpacity=".8" strokeWidth=".9" fill="none" strokeLinecap="round" /></g><rect x="-2.300" y="0" width="4.600" height="4.500" rx="1" fill="#1b2a52" /></g>)}</svg></div>;
}
