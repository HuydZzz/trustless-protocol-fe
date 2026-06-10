import './ProofTicker.css'

const ROUTES = ['ETH→SOL', 'ARB→BASE', 'OP→ETH', 'SOL→ETH', 'BASE→ARB', 'ETH→OP']

function hash(i) {
  const hex = '0123456789ABCDEF'
  let a = ''
  let b = ''
  const seed = (i + 1) * 2654435761
  for (let k = 0; k < 4; k++) {
    a += hex[(seed >> (k * 4)) & 15]
    b += hex[(seed >> (k * 4 + 8)) & 15]
  }
  return `0x${a}…${b}`
}

const ITEMS = Array.from({ length: 8 }, (_, i) => ({
  hash: hash(i),
  route: ROUTES[i % ROUTES.length],
  ms: 240 + ((i * 97) % 420),
}))

export default function ProofTicker() {
  const row = (key) => (
    <div className="ticker__group" key={key} aria-hidden={key > 0}>
      {ITEMS.map((it, i) => (
        <span className="ticker__item mono" key={i}>
          {it.hash} — <span className="ticker__ok">verified ✓</span> / {it.route} /{' '}
          {it.ms}ms
        </span>
      ))}
    </div>
  )

  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker__track">
        {row(0)}
        {row(1)}
      </div>
    </div>
  )
}
