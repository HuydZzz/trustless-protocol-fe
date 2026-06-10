// Wireframe comparison diagrams — 1px stroke, pathLength normalized for draw-in.
// Left = existing middleware (danger), right = TMP (accent).

const P = { pathLength: 1, fill: 'none', strokeWidth: 1.2, vectorEffect: 'non-scaling-stroke' }

export function DiagramSecurityTMP() {
  return (
    <svg viewBox="0 0 220 120" className="diagram">
      <rect x="14" y="42" width="36" height="36" {...P} stroke="currentColor" />
      <rect x="170" y="42" width="36" height="36" {...P} stroke="currentColor" />
      <line x1="50" y1="60" x2="96" y2="60" {...P} stroke="currentColor" />
      <line x1="124" y1="60" x2="170" y2="60" {...P} stroke="currentColor" />
      <path d="M110 46 L124 60 L110 74 L96 60 Z" {...P} stroke="var(--accent)" />
      <path d="M104 60 L109 65 L117 55" {...P} stroke="var(--accent)" />
    </svg>
  )
}

export function DiagramSecurityExisting() {
  return (
    <svg viewBox="0 0 220 120" className="diagram">
      <rect x="14" y="42" width="36" height="36" {...P} stroke="currentColor" />
      <rect x="170" y="42" width="36" height="36" {...P} stroke="currentColor" />
      <line x1="50" y1="60" x2="92" y2="60" {...P} stroke="currentColor" strokeDasharray="3 4" />
      <line x1="128" y1="60" x2="170" y2="60" {...P} stroke="currentColor" strokeDasharray="3 4" />
      <path d="M110 44 L126 52 L126 68 L110 76 L94 68 L94 52 Z" {...P} stroke="var(--danger)" />
      <line x1="110" y1="12" x2="110" y2="36" {...P} stroke="var(--danger)" />
      <path d="M106 30 L110 36 L114 30" {...P} stroke="var(--danger)" />
      <line x1="66" y1="104" x2="92" y2="76" {...P} stroke="var(--danger)" />
      <path d="M84 78 L92 76 L90 84" {...P} stroke="var(--danger)" />
      <line x1="156" y1="104" x2="128" y2="76" {...P} stroke="var(--danger)" />
      <path d="M130 84 L128 76 L136 78" {...P} stroke="var(--danger)" />
    </svg>
  )
}

export function DiagramCostTMP() {
  return (
    <svg viewBox="0 0 220 120" className="diagram">
      <circle cx="110" cy="60" r="22" {...P} stroke="var(--accent)" />
      <text x="110" y="65" textAnchor="middle" className="diagram__label" fill="var(--accent)">
        zk
      </text>
      <line x1="34" y1="60" x2="88" y2="60" {...P} stroke="currentColor" />
      <line x1="132" y1="60" x2="186" y2="60" {...P} stroke="currentColor" />
      <circle cx="28" cy="60" r="5" {...P} stroke="currentColor" />
      <circle cx="192" cy="60" r="5" {...P} stroke="currentColor" />
    </svg>
  )
}

export function DiagramCostExisting() {
  const nodes = [
    [40, 28], [110, 16], [180, 28], [28, 78], [82, 60], [138, 60], [192, 78], [110, 100],
  ]
  return (
    <svg viewBox="0 0 220 120" className="diagram">
      {nodes.map(([x, y], i) =>
        nodes.slice(i + 1).map(([x2, y2], j) => (
          <line key={`${i}-${j}`} x1={x} y1={y} x2={x2} y2={y2} {...P} stroke="currentColor" opacity="0.35" />
        )),
      )}
      {nodes.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="6" {...P} stroke="var(--danger)" />
      ))}
    </svg>
  )
}

export function DiagramUsecasesTMP() {
  const spokes = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2 - Math.PI / 2
    return [110 + Math.cos(a) * 78, 60 + Math.sin(a) * 44]
  })
  return (
    <svg viewBox="0 0 220 120" className="diagram">
      <rect x="96" y="46" width="28" height="28" {...P} stroke="var(--accent)" />
      {spokes.map(([x, y], i) => (
        <g key={i}>
          <line x1="110" y1="60" x2={x} y2={y} {...P} stroke="currentColor" opacity="0.6" />
          <circle cx={x} cy={y} r="4.5" {...P} stroke="var(--accent)" />
        </g>
      ))}
    </svg>
  )
}

export function DiagramUsecasesExisting() {
  return (
    <svg viewBox="0 0 220 120" className="diagram">
      <circle cx="34" cy="60" r="9" {...P} stroke="currentColor" />
      <circle cx="186" cy="60" r="9" {...P} stroke="currentColor" />
      <line x1="43" y1="54" x2="177" y2="54" {...P} stroke="var(--danger)" />
      <line x1="43" y1="66" x2="177" y2="66" {...P} stroke="var(--danger)" />
      <text x="110" y="46" textAnchor="middle" className="diagram__label" fill="currentColor">
        bridge only
      </text>
    </svg>
  )
}
