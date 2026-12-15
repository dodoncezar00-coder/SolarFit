/** A sun drawn from twelve curved rays, echoing the flowing lines of the hero. */
export function Logo({ className = '' }: { className?: string }) {
  const rays = Array.from({ length: 12 }, (_, i) => i * 30)
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <circle cx="20" cy="20" r="5.2" fill="currentColor" stroke="none" />
      {rays.map((a) => (
        <path key={a} d="M20 11.5 C 22 9, 21 6, 23.5 3.5" transform={`rotate(${a} 20 20)`} />
      ))}
    </svg>
  )
}
