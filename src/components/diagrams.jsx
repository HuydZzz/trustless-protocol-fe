// Comparison diagrams — refined to match the solid icon language of the site.
// Chain nodes: rounded outline squares. Key elements: solid fills
// (accent = TMP, danger = existing). Stroked parts draw in; solid parts
// (class "d-solid") pop in.

const P = {
  pathLength: 1,
  fill: 'none',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  vectorEffect: 'non-scaling-stroke',
}

// dashed elements keep their pattern (no pathLength/draw animation — they fade in)
const PD = {
  fill: 'none',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  vectorEffect: 'non-scaling-stroke',
  strokeDasharray: '2.5 6',
  className: 'd-dash',
}

const node = (x) => (
  <rect x={x} y="42" width="36" height="36" rx="9" {...P} stroke="currentColor" />
)

/* ── Security ───────────────────────────────────────────── */

// Direct chain-to-chain link, sealed by a solid verification badge.
export function DiagramSecurityTMP() {
  return (
    <svg viewBox="0 0 220 120" className="diagram">
      {node(14)}
      {node(170)}
      <line x1="50" y1="60" x2="92" y2="60" {...P} stroke="var(--accent)" opacity="0.7" />
      <line x1="128" y1="60" x2="170" y2="60" {...P} stroke="var(--accent)" opacity="0.7" />
      <circle className="d-solid" cx="110" cy="60" r="16" fill="var(--accent)" />
      <path
        className="d-solid"
        d="M103.5 60.5 L108 65 L116.5 54.5"
        fill="none"
        stroke="var(--bg)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// A third party wedged between the chains, under attack.
export function DiagramSecurityExisting() {
  return (
    <svg viewBox="0 0 220 120" className="diagram">
      {node(14)}
      {node(170)}
      <line x1="50" y1="60" x2="90" y2="60" {...PD} stroke="currentColor" />
      <line x1="130" y1="60" x2="170" y2="60" {...PD} stroke="currentColor" />
      <path
        className="d-solid"
        d="M110 42 L126.5 51.5 L126.5 68.5 L110 78 L93.5 68.5 L93.5 51.5 Z"
        fill="var(--danger)"
      />
      <line
        className="d-solid"
        x1="110"
        y1="52"
        x2="110"
        y2="63"
        stroke="var(--bg)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle className="d-solid" cx="110" cy="69.5" r="1.7" fill="var(--bg)" />
    </svg>
  )
}

/* ── Cost ───────────────────────────────────────────────── */

// One lightweight zk prover is all it takes.
export function DiagramCostTMP() {
  return (
    <svg viewBox="0 0 220 120" className="diagram">
      <rect x="22" y="51" width="18" height="18" rx="6" {...P} stroke="currentColor" />
      <rect x="180" y="51" width="18" height="18" rx="6" {...P} stroke="currentColor" />
      <line x1="40" y1="60" x2="92" y2="60" {...P} stroke="currentColor" />
      <line x1="128" y1="60" x2="180" y2="60" {...P} stroke="currentColor" />
      <circle className="d-solid" cx="110" cy="60" r="18" fill="var(--accent)" />
      <text
        className="d-solid"
        x="110"
        y="65"
        textAnchor="middle"
        fill="var(--bg)"
        fontFamily="var(--font-mono)"
        fontSize="14"
        fontWeight="700"
      >
        ZK
      </text>
    </svg>
  )
}

// A heavy mesh of validator nodes, all interconnected.
export function DiagramCostExisting() {
  const ring = [
    [110, 18],
    [163, 39],
    [163, 81],
    [110, 102],
    [57, 81],
    [57, 39],
  ]
  const center = [110, 60]
  return (
    <svg viewBox="0 0 220 120" className="diagram">
      {ring.map(([x, y], i) => {
        const [nx, ny] = ring[(i + 1) % ring.length]
        return (
          <line
            key={`e${i}`}
            x1={x}
            y1={y}
            x2={nx}
            y2={ny}
            {...P}
            strokeWidth="1"
            stroke="currentColor"
            opacity="0.35"
          />
        )
      })}
      {ring.map(([x, y], i) => (
        <line
          key={`s${i}`}
          x1={center[0]}
          y1={center[1]}
          x2={x}
          y2={y}
          {...P}
          strokeWidth="1"
          stroke="currentColor"
          opacity="0.35"
        />
      ))}
      {[...ring, center].map(([x, y], i) => (
        <circle key={`n${i}`} className="d-solid" cx={x} cy={y} r="4.5" fill="var(--danger)" />
      ))}
    </svg>
  )
}

/* ── Usecases ───────────────────────────────────────────── */

// One hub, every kind of integration radiating out.
export function DiagramUsecasesTMP() {
  const spokes = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2 - Math.PI / 2
    return [110 + Math.cos(a) * 76, 60 + Math.sin(a) * 42]
  })
  return (
    <svg viewBox="0 0 220 120" className="diagram">
      {spokes.map(([x, y], i) => (
        <line
          key={`l${i}`}
          x1={110 + (x - 110) * 0.3}
          y1={60 + (y - 60) * 0.3}
          x2={x}
          y2={y}
          {...P}
          strokeWidth="1.2"
          stroke="currentColor"
          opacity="0.55"
        />
      ))}
      <rect className="d-solid" x="97" y="47" width="26" height="26" rx="8" fill="var(--accent)" />
      {spokes.map(([x, y], i) => (
        <circle key={`d${i}`} className="d-solid" cx={x} cy={y} r="4.5" fill="var(--accent)" />
      ))}
    </svg>
  )
}

// One rigid pipe; every other route is closed.
export function DiagramUsecasesExisting() {
  return (
    <svg viewBox="0 0 220 120" className="diagram">
      {node(14)}
      {node(170)}
      <line x1="50" y1="60" x2="170" y2="60" {...P} strokeWidth="2.2" stroke="var(--danger)" />
      <path d="M55 42 C 80 14, 140 14, 165 42" {...PD} stroke="currentColor" opacity="0.4" />
      <line x1="105" y1="16" x2="115" y2="26" {...P} stroke="var(--danger)" />
      <line x1="115" y1="16" x2="105" y2="26" {...P} stroke="var(--danger)" />
    </svg>
  )
}
