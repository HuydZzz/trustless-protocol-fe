// Minimal hairline glyphs for the Why TMP table — one per cell, sitting to
// the right of the copy. Pure strokes on transparent ground; colors follow
// the site tokens via CSS vars.

const INK = 'rgba(242, 245, 243, 0.45)'
const ACCENT = 'var(--accent)'
const DANGER = 'var(--danger)'
const BG = '#070a09'

const base = {
  viewBox: '0 0 200 120',
  fill: 'none',
  xmlns: 'http://www.w3.org/2000/svg',
  'aria-hidden': true,
}
const stroke = { strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }

/* Security / TMP — a direct channel sealed by the source chain */
const SecurityTmp = () => (
  <svg {...base}>
    <rect x="10" y="38" width="44" height="44" rx="11" stroke={INK} {...stroke} />
    <rect x="146" y="38" width="44" height="44" rx="11" stroke={INK} {...stroke} />
    <line x1="54" y1="60" x2="86" y2="60" stroke={ACCENT} {...stroke} />
    <line x1="114" y1="60" x2="146" y2="60" stroke={ACCENT} {...stroke} />
    <circle cx="100" cy="60" r="14" fill={ACCENT} />
    <path d="M94 60.5 L98.2 64.5 L106.5 55.5" stroke={BG} strokeWidth="2.4" {...stroke} />
  </svg>
)

/* Security / Existing — a third party in the middle, exposed */
const SecurityExisting = () => (
  <svg {...base}>
    <rect x="10" y="38" width="44" height="44" rx="11" stroke={INK} {...stroke} />
    <rect x="146" y="38" width="44" height="44" rx="11" stroke={INK} {...stroke} />
    <line x1="54" y1="60" x2="83" y2="60" stroke={INK} {...stroke} strokeDasharray="2 6" />
    <line x1="117" y1="60" x2="146" y2="60" stroke={INK} {...stroke} strokeDasharray="2 6" />
    <polygon
      points="100,44 113.8,52 113.8,68 100,76 86.2,68 86.2,52"
      stroke={DANGER}
      {...stroke}
    />
    <line x1="100" y1="53" x2="100" y2="63" stroke={DANGER} strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="100" cy="68.5" r="1.6" fill={DANGER} />
    <line x1="128" y1="22" x2="111" y2="44" stroke={DANGER} {...stroke} />
    <path d="M111.5 36.5 L111 44 L117.5 41" stroke={DANGER} {...stroke} />
  </svg>
)

/* Cost / TMP — one zk prover is the whole infrastructure */
const CostTmp = () => (
  <svg {...base}>
    <rect x="14" y="46" width="28" height="28" rx="8" stroke={INK} {...stroke} />
    <rect x="158" y="46" width="28" height="28" rx="8" stroke={INK} {...stroke} />
    <line x1="42" y1="60" x2="83" y2="60" stroke={INK} {...stroke} />
    <line x1="117" y1="60" x2="158" y2="60" stroke={INK} {...stroke} />
    <circle cx="100" cy="60" r="17" stroke={ACCENT} {...stroke} />
    <text
      x="100"
      y="64"
      textAnchor="middle"
      fill={ACCENT}
      fontFamily="var(--font-mono)"
      fontSize="11"
      letterSpacing="1"
    >
      ZK
    </text>
  </svg>
)

/* Cost / Existing — a heavy fully-meshed validator set */
const CostExisting = () => {
  const ring = Array.from({ length: 6 }, (_, i) => {
    const a = ((i * 60 - 90) * Math.PI) / 180
    return [100 + 62 * Math.cos(a), 60 + 38 * Math.sin(a)]
  })
  const pts = [...ring, [100, 60]]
  return (
    <svg {...base}>
      {pts.map(([x1, y1], i) =>
        pts.slice(i + 1).map(([x2, y2], j) => (
          <line
            key={`${i}-${j}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="rgba(242, 245, 243, 0.16)"
            strokeWidth="1"
          />
        )),
      )}
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="7" stroke={DANGER} {...stroke} fill={BG} />
      ))}
    </svg>
  )
}

/* Use cases / TMP — one hub, every shape of data */
const UsecasesTmp = () => {
  const spokes = Array.from({ length: 6 }, (_, i) => {
    const a = ((i * 60 - 90) * Math.PI) / 180
    return {
      sx: 100 + 22 * Math.cos(a),
      sy: 60 + 16 * Math.sin(a),
      ex: 100 + 66 * Math.cos(a),
      ey: 60 + 40 * Math.sin(a),
      shape: ['circle', 'square', 'triangle'][i % 3],
    }
  })
  return (
    <svg {...base}>
      {spokes.map((s, i) => (
        <line
          key={i}
          x1={s.sx}
          y1={s.sy}
          x2={s.ex}
          y2={s.ey}
          stroke={ACCENT}
          strokeWidth="1"
          opacity="0.45"
        />
      ))}
      <rect x="87" y="47" width="26" height="26" rx="7" fill={ACCENT} />
      {spokes.map((s, i) => {
        if (s.shape === 'circle') return <circle key={i} cx={s.ex} cy={s.ey} r="4.5" fill={ACCENT} />
        if (s.shape === 'square')
          return <rect key={i} x={s.ex - 4} y={s.ey - 4} width="8" height="8" rx="2" fill={ACCENT} />
        return (
          <polygon
            key={i}
            points={`${s.ex},${s.ey - 5} ${s.ex + 4.6},${s.ey + 3.8} ${s.ex - 4.6},${s.ey + 3.8}`}
            fill={ACCENT}
          />
        )
      })}
    </svg>
  )
}

/* Use cases / Existing — one rigid pipe, other routes closed */
const UsecasesExisting = () => (
  <svg {...base}>
    <rect x="10" y="44" width="40" height="40" rx="10" stroke={INK} {...stroke} />
    <rect x="150" y="44" width="40" height="40" rx="10" stroke={INK} {...stroke} />
    <line x1="50" y1="64" x2="150" y2="64" stroke={DANGER} strokeWidth="2" strokeLinecap="round" />
    <path d="M56 46 C 76 22, 124 22, 144 46" stroke={INK} {...stroke} strokeDasharray="2 6" opacity="0.6" />
    <line x1="95.5" y1="23.5" x2="104.5" y2="32.5" stroke={DANGER} {...stroke} />
    <line x1="104.5" y1="23.5" x2="95.5" y2="32.5" stroke={DANGER} {...stroke} />
  </svg>
)

export const AUDIT_ART = {
  Security: { tmp: <SecurityTmp />, existing: <SecurityExisting /> },
  Cost: { tmp: <CostTmp />, existing: <CostExisting /> },
  'Use cases': { tmp: <UsecasesTmp />, existing: <UsecasesExisting /> },
}
