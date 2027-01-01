/** A quiet bay at sunrise, or by night with the lamps lit. It fills whatever room it gets. */
export function CoastScene({ night, className }: { night: boolean; className?: string }) {
  const c = night
    ? { sky: "#15264b", glow: "#2b4274", far: "#223a63", near: "#1b3050", sea: "#12315a", wave: "#2c5585", sand: "#8f8868", hut: "#5b4433" }
    : { sky: "#ffd79a", glow: "#ffeec9", far: "#8fb9a4", near: "#5f9a72", sea: "#57b3c9", wave: "#a9dfe9", sand: "#f1dca4", hut: "#c98a4b" };
  return (
    <svg viewBox="0 0 256 120" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      <rect width={256} height={120} fill={c.sky} />
      <ellipse cx={176} cy={64} rx={120} ry={44} fill={c.glow} />
      {night ? (
        <>
          <path d="M190 14a15 15 0 1 0 13 23 13 13 0 0 1-13-23Z" fill="#fff1c4" />
          <g fill="#fff">
            {[[24, 18], [58, 34], [92, 12], [128, 26], [150, 10], [226, 22], [240, 48], [36, 52]].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r={1.2} />
            ))}
          </g>
        </>
      ) : (
        <>
          <circle cx={186} cy={44} r={17} fill="#ff9f4a" />
          <path d="M30 26q5-6 10 0 5-6 10 0M62 16q4-5 8 0 4-5 8 0M214 20q4-5 8 0 4-5 8 0" fill="none" stroke="#8a5a33" strokeWidth={1.8} strokeLinecap="round" />
        </>
      )}
      <path d="M40 80 84 38q5-5 10 0l20 18 16-10q4-2 8 1l44 33Z" fill={c.far} />
      <path d="M76 46l8-8q5-5 10 0l9 8-7 4-6-4-6 5Z" fill={night ? "#8494b5" : "#f6efdc"} />
      <path d="M0 78Q40 58 92 72t164 2V120H0Z" fill={c.near} />
      <path d="M0 84Q70 74 130 82t126-2V120H0Z" fill={c.sea} />
      <path d="M146 94q6-4 12 0t12 0 12 0M204 104q6-4 12 0t12 0 12 0M112 106q6-4 12 0t12 0" fill="none" stroke={c.wave} strokeWidth={2.2} strokeLinecap="round" />
      <path d="M0 88Q46 84 84 98 104 108 112 120H0Z" fill={c.sand} />
      <Hut x={18} y={80} wall={c.hut} night={night} />
      <Hut x={50} y={86} wall={c.hut} night={night} />
      <g fill="none" strokeLinecap="round">
        <path d="M88 104q8-20 2-42" stroke="#80562f" strokeWidth={3.6} />
        <path d="M90 62q-10-9-19 2M90 62q10-9 19 3M90 62q-12 0-13 12M90 62q11 0 13 12M90 62q-1-8-9-11" stroke={night ? "#2f6b46" : "#3f7d45"} strokeWidth={4} />
      </g>
      <g>
        <path d="M172 88h40l-7 9h-26Z" fill="#8a4f2b" />
        <path d="M193 86V62q15 8 16 22Z" fill="#e2703a" />
        <path d="M190 86V66q-10 7-12 18Z" fill="#fff6e0" />
      </g>
    </svg>
  );
}

function Hut({ x, y, wall, night }: { x: number; y: number; wall: string; night: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M3 12V20M12 12V20M21 12V20" stroke="#5e3a20" strokeWidth={2.2} />
      <path d="M2 3H22V14H2Z" fill={wall} />
      <path d="M8.5 5h7v9h-7Z" fill={night ? "#ffcf5a" : "#5e3a20"} />
      <path d="M-4 5Q3 0 4-8 12-3 20-8 21 0 28 5Z" fill="#9c3f2b" />
    </g>
  );
}
