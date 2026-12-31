/** Coast, city limits and the Ciliwung, simplified to 45-degree lines like a transit map. */

const CITY_LIMITS =
  "M52 98 L120 98 L166 52 L306 52 L346 92 L468 92 L498 62 L612 62 L640 90 L716 90 L752 54 L900 54 L936 90 L1010 90 L1040 60 L1126 60 L1160 94 L1176 200 L1176 520 L1136 560 L1080 616 L1020 676 L1020 880 L950 962 L570 962 L460 856 L230 856 L100 726 L100 480 L24 404 L24 170 Z";

export function JakartaGround({ detailed = true }: { detailed?: boolean }) {
  return (
    <g aria-hidden>
      <rect x={-1200} y={-1000} width={3600} height={3000} fill="var(--land)" />
      <path
        d="M-1200 -1000 H2400 V94 H1160 L1126 60 H1040 L1010 90 H936 L900 54 H752 L716 90 H640 L612 62 H498 L468 92 H346 L306 52 H166 L120 98 H-1200 Z"
        fill="var(--sea)"
      />
      <path d={CITY_LIMITS} fill="var(--city)" />
      {detailed && (
        <>
          <path
            d="M672 962 L672 860 L716 816 L716 640 L614 538 L614 398 L600 384 L600 160 L576 136 L576 62"
            fill="none"
            stroke="var(--river)"
            strokeWidth={13}
            strokeLinejoin="round"
          />
          <g fill="#7f93a8" fontSize={15} fontWeight={600} textAnchor="middle">
            <text x={576} y={34} fill="#4c86ab" fontStyle="italic">
              Teluk Jakarta
            </text>
            <text transform="translate(48 640) rotate(-90)">Tangerang</text>
            <text transform="translate(1150 730) rotate(90)">Bekasi</text>
            <text x={330} y={930}>
              Depok
            </text>
          </g>
        </>
      )}
    </g>
  );
}
