/** A village on stilts between the rice terraces and the sea, for the front page. */
export function Cover({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <rect width={160} height={90} fill="#bfe6ee" />
      <circle cx={127} cy={20} r={9} fill="#ffd978" />
      <path d="M0 50H160V90H0Z" fill="#3f9fb5" />
      <path d="M0 62q10-3 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0V90H0Z" fill="#358ca3" />
      {/* The mountain and the terraces below it. */}
      <path d="M38 52 68 17q4-4 8 0l32 35Z" fill="#5c8a72" />
      <path d="M62 24 68 17q4-4 8 0l7 7.5-6 3-5-3-5 3Z" fill="#d9e6d2" />
      <path d="M18 60Q34 38 74 38t66 22q-28 11-61 11T18 60Z" fill="#8fbf5a" />
      <path d="M25 60Q42 45 74 45t57 15q-26 8-53 8t-53-8Z" fill="#a9d06a" />
      <path d="M36 60Q52 52 76 52t43 8q-20 5-42 5t-41-5Z" fill="#cfe08a" />
      <path d="M18 60q28 11 61 11t61-11q1 4-5 6-26 10-56 10T23 66q-6-2-5-6Z" fill="#ead9a4" />
      <Hut x={52} y={47} />
      <Hut x={73} y={51} />
      <Hut x={95} y={46} />
      <Palm x={37} y={61} />
      <Palm x={122} y={60} />
      {/* A trading boat on its way to the island. */}
      <path d="M126 76h24l-5 7h-14Z" fill="#7a4526" />
      <path d="M137 75V56q10 7 11 19Z" fill="#fff6e0" />
      <path d="M135 75V60q-6 6-7 15Z" fill="#e2703a" />
    </svg>
  );
}

function Hut({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M2 9V14M7 9V14M12 9V14" stroke="#5e3a20" strokeWidth={1.2} />
      <path d="M1 4H13V10H1Z" fill="#c98a4b" />
      <path d="M5.5 5.5h3V10h-3Z" fill="#5e3a20" />
      <path d="M-2 5Q2 2 2-3 7 0 12-3q0 5 4 8Z" fill="#8c3f2b" />
    </g>
  );
}

function Palm({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="none" strokeLinecap="round">
      <path d="M0 0Q2-9 0-17" stroke="#80562f" strokeWidth={1.8} />
      <path d="M0-17q-5-4-9 1M0-17q5-4 9 1M0-17q-5 0-6 6M0-17q5 0 6 6M0-17q0-4-3-6" stroke="#3f7d45" strokeWidth={2} />
    </g>
  );
}
