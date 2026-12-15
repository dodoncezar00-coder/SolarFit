/** A small animated roof: a sun crosses the sky and the chimney's shadow sweeps over the panels. */
export function RoofSketch() {
  const cells = Array.from({ length: 24 }, (_, i) => ({ x: i % 8, y: Math.floor(i / 8) }))
  const panels = new Set([1, 2, 3, 6, 9, 10, 11, 14, 17, 18, 19, 22])
  return (
    <svg viewBox="0 0 400 300" className="w-full rounded-2xl bg-night" role="img" aria-label="Roof with solar panels and a moving shadow">
      <defs>
        <radialGradient id="sunglow">
          <stop offset="0" stopColor="#ffd666" />
          <stop offset="1" stopColor="#ffd666" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g>
        <circle r="34" fill="url(#sunglow)">
          <animateMotion dur="9s" repeatCount="indefinite" path="M30 200 Q200 -20 370 200" />
        </circle>
        <circle r="10" fill="#ffd666">
          <animateMotion dur="9s" repeatCount="indefinite" path="M30 200 Q200 -20 370 200" />
        </circle>
      </g>
      <polygon points="40,150 360,150 380,270 20,270" fill="#3a382f" />
      {cells.map(({ x, y }, i) => {
        const x0 = 52 + x * 37
        const y0 = 160 + y * 35
        return panels.has(i) ? (
          <rect key={i} x={x0} y={y0} width="33" height="30" rx="2" fill="#1f2b3a" stroke="#8fd3ff" strokeOpacity="0.5" />
        ) : (
          <rect key={i} x={x0} y={y0} width="33" height="30" rx="2" fill="#4a473c" />
        )
      })}
      <rect x="236" y="118" width="22" height="44" fill="#6b6658" />
      <polygon points="236,162 258,162 250,270 210,270" fill="#000" opacity="0.35">
        <animate attributeName="points" dur="9s" repeatCount="indefinite" values="236,162 258,162 380,240 330,270;236,162 258,162 262,270 232,270;236,162 258,162 160,270 110,240" />
      </polygon>
    </svg>
  )
}
