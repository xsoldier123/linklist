export default function Icon({ i, className = '' }) {
  const [w, h, , , d] = i.icon
  return <svg viewBox={`0 0 ${w} ${h}`} className={`inline-block h-[1em] w-[1.25em] shrink-0 align-[-0.125em] ${className}`} fill="currentColor" aria-hidden="true"><path d={d} /></svg>
}
