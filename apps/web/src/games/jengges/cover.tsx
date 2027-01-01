/** Three cards on a mat under a night sky. */
export function Cover({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <rect width={160} height={90} fill="#182447" />
      <circle cx={132} cy={18} r={8} fill="#f6e6b4" />
      <path d="M0 62H160V90H0Z" fill="#b98a4e" />
      {[-16, 0, 16].map((angle) => (
        <rect key={angle} x={66} y={30} width={28} height={40} rx={3} fill="#fffaf0" stroke="#c9b893" transform={`rotate(${angle} 80 88)`} />
      ))}
    </svg>
  );
}
