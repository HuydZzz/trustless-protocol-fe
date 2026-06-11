// Row illustrations for the Why TMP table — one sparse hairline drawing per
// criterion, sitting right of the text. Green = the TMP path, dim dashed +
// red = the old middleman way. Strokes draw in, solids pop, dashes fade.

const P = {
  pathLength: 1,
  fill: 'none',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  vectorEffect: 'non-scaling-stroke',
}

const PD = {
  fill: 'none',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  vectorEffect: 'non-scaling-stroke',
  strokeDasharray: '2.5 6',
  className: 'd-dash',
}

// Security — the direct sealed link; the middleman detour above is bypassed.
export function ArtSecurity() {
  return (
    <svg viewBox="0 0 240 120" className="audit__art-svg">
      <rect x="16" y="64" width="34" height="34" rx="9" {...P} stroke="currentColor" />
      <rect x="190" y="64" width="34" height="34" rx="9" {...P} stroke="currentColor" />
      <line x1="50" y1="81" x2="190" y2="81" {...P} stroke="var(--accent)" />
      <circle className="d-solid" cx="120" cy="81" r="6" fill="var(--accent)" />
      <path d="M50 64 C 78 22, 162 22, 190 64" {...PD} stroke="currentColor" opacity="0.35" />
      <circle cx="120" cy="32" r="7" {...P} stroke="var(--danger)" opacity="0.55" />
      <line x1="115" y1="27" x2="125" y2="37" {...P} stroke="var(--danger)" opacity="0.55" />
    </svg>
  )
}

// Cost — one zk prover vs a tangle of validator nodes.
export function ArtCost() {
  const mesh = [
    [178, 28],
    [216, 50],
    [204, 92],
    [156, 92],
    [144, 50],
  ]
  return (
    <svg viewBox="0 0 240 120" className="audit__art-svg">
      <circle className="d-solid" cx="48" cy="60" r="9" fill="var(--accent)" />
      <line x1="64" y1="60" x2="104" y2="60" {...P} stroke="var(--accent)" opacity="0.7" />
      <line x1="48" y1="38" x2="48" y2="24" {...P} stroke="currentColor" opacity="0.4" />
      <line x1="48" y1="82" x2="48" y2="96" {...P} stroke="currentColor" opacity="0.4" />
      {mesh.map(([x, y], i) =>
        mesh
          .slice(i + 1)
          .map(([x2, y2], j) => (
            <line
              key={`${i}-${j}`}
              x1={x}
              y1={y}
              x2={x2}
              y2={y2}
              {...P}
              strokeWidth="1"
              stroke="currentColor"
              opacity="0.22"
            />
          )),
      )}
      {mesh.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="4.5" {...P} stroke="var(--danger)" opacity="0.55" />
      ))}
    </svg>
  )
}

// Use cases — one hub radiating everywhere vs the single rigid pipe.
export function ArtUsecases() {
  const spokes = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2 - Math.PI / 2
    return [78 + Math.cos(a) * 56, 60 + Math.sin(a) * 40]
  })
  return (
    <svg viewBox="0 0 240 120" className="audit__art-svg">
      {spokes.map(([x, y], i) => (
        <line
          key={`l${i}`}
          x1={78 + (x - 78) * 0.32}
          y1={60 + (y - 60) * 0.32}
          x2={x}
          y2={y}
          {...P}
          strokeWidth="1.2"
          stroke="var(--accent)"
          opacity="0.6"
        />
      ))}
      <rect className="d-solid" x="67" y="49" width="22" height="22" rx="7" fill="var(--accent)" />
      {spokes.map(([x, y], i) => (
        <circle key={`d${i}`} className="d-solid" cx={x} cy={y} r="3.5" fill="var(--accent)" />
      ))}
      <line x1="166" y1="60" x2="224" y2="60" {...PD} stroke="var(--danger)" opacity="0.5" />
      <circle cx="166" cy="60" r="4" {...P} stroke="currentColor" opacity="0.4" />
      <circle cx="224" cy="60" r="4" {...P} stroke="currentColor" opacity="0.4" />
    </svg>
  )
}
