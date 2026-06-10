// Wireframe icons — one per usecase, stroke-drawn in accent on card entry.
const P = { pathLength: 1, fill: 'none', strokeWidth: 1.2, stroke: 'currentColor', vectorEffect: 'non-scaling-stroke' }

export const IconOracle = () => (
  <svg viewBox="0 0 64 64" className="uc-icon">
    <circle cx="32" cy="32" r="9" {...P} />
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2
      const x1 = 32 + Math.cos(a) * 14
      const y1 = 32 + Math.sin(a) * 14
      const x2 = 32 + Math.cos(a) * 24
      const y2 = 32 + Math.sin(a) * 24
      return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} {...P} />
    })}
  </svg>
)

export const IconCex = () => (
  <svg viewBox="0 0 64 64" className="uc-icon">
    <rect x="22" y="30" width="28" height="22" {...P} />
    <path d="M10 18 L34 18 M34 18 L27 11 M34 18 L27 25" {...P} />
    <path d="M36 41 L48 41" {...P} />
    <circle cx="29" cy="41" r="3" {...P} />
  </svg>
)

export const IconBridge = () => (
  <svg viewBox="0 0 64 64" className="uc-icon">
    <path d="M8 44 L20 44 M44 44 L56 44" {...P} />
    <path d="M20 44 C 26 28, 38 28, 44 44" {...P} />
    <line x1="26" y1="35" x2="26" y2="44" {...P} />
    <line x1="32" y1="32" x2="32" y2="44" {...P} />
    <line x1="38" y1="35" x2="38" y2="44" {...P} />
    <circle cx="12" cy="51" r="3.5" {...P} />
    <circle cx="52" cy="51" r="3.5" {...P} />
  </svg>
)

export const IconX402 = () => (
  <svg viewBox="0 0 64 64" className="uc-icon">
    <rect x="12" y="14" width="40" height="10" rx="2" {...P} />
    <rect x="12" y="28" width="40" height="10" rx="2" {...P} />
    <rect x="12" y="42" width="40" height="10" rx="2" {...P} />
    <path d="M42 45 L45 49 L51 41" {...P} />
    <line x1="17" y1="19" x2="25" y2="19" {...P} />
    <line x1="17" y1="33" x2="25" y2="33" {...P} />
  </svg>
)

export const IconUI = () => (
  <svg viewBox="0 0 64 64" className="uc-icon">
    <rect x="10" y="14" width="44" height="34" rx="2" {...P} />
    <line x1="10" y1="22" x2="54" y2="22" {...P} />
    <circle cx="15" cy="18" r="1.4" {...P} />
    <circle cx="20" cy="18" r="1.4" {...P} />
    <path d="M25 35 L30 40 L39 29" {...P} />
  </svg>
)

export const IconPayment = () => (
  <svg viewBox="0 0 64 64" className="uc-icon">
    <rect x="10" y="20" width="36" height="24" rx="2" {...P} />
    <line x1="10" y1="28" x2="46" y2="28" {...P} />
    <circle cx="48" cy="42" r="8" {...P} />
    <path d="M45 42 L47.5 44.5 L52 39.5" {...P} />
  </svg>
)

export const IconDID = () => (
  <svg viewBox="0 0 64 64" className="uc-icon">
    <path d="M32 14 C 22 14, 18 22, 18 32 C 18 42, 22 50, 32 50" {...P} />
    <path d="M32 20 C 26 20, 24 26, 24 32 C 24 38, 26 44, 32 44" {...P} />
    <path d="M32 26 C 30 26, 30 29, 30 32 C 30 35, 30 38, 32 38" {...P} />
    <path d="M38 18 C 44 22, 46 27, 46 32 C 46 37, 44 42, 38 46" {...P} />
    <circle cx="32" cy="32" r="2" {...P} />
  </svg>
)
