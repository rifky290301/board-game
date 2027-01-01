import { cardOf } from "@kj/game/jengges";
import { Coffee, Kentongan, Lamp, LampGlow } from "./art/post";
import { CardArt } from "./playing-card";

const CARDS = [
  { card: cardOf("heart", 11), angle: -24 },
  { card: cardOf("heart", 12), angle: -8 },
  { card: cardOf("heart", 13), angle: 8 },
  { card: 52, angle: 24 },
];

/** A hand of cards on the mat of the ronda post, under the lamp. */
export function Cover({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <defs>
        <LampGlow id="jengges-cover-glow" strength={0.9} />
      </defs>
      <rect width={160} height={90} fill="#131d42" />
      {[[22, 24], [44, 15], [118, 20], [138, 34], [60, 30]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={0.8} fill="#fff" />
      ))}
      <circle cx={136} cy={19} r={6.5} fill="#f8ecc4" />
      <path d="M0 58Q40 42 82 54T160 46V90H0Z" fill="#1d2a57" />
      <path d="M100 57V50L112 42 124 50V57ZM28 58V52L38 45 48 52V58Z" fill="#131b3a" />
      <path d="M108 51h4v4h-4zM35 53h4v3h-4z" fill="#ffd166" />
      <path d="M0 66H160V90H0Z" fill="#c79a58" />
      <path d="M0 72H160M0 78H160M0 84H160" stroke="#a97c3e" strokeWidth={1.2} strokeDasharray="6 3" />
      <path d="M0 0H160V7H0Z" fill="#5d3c20" />
      <path d="M12 0h6V68h-6zM142 0h6V68h-6z" fill="#b5843f" />
      <path d="M13.5 0V68M143.5 0V68" stroke="#d8a763" strokeWidth={1.2} />
      <path d="M0 64H160" stroke="#8a5f2e" strokeWidth={4} />
      <g transform="translate(80 19) scale(0.55)">
        <Lamp glow="jengges-cover-glow" />
      </g>
      <g transform="translate(32 21) scale(0.62)">
        <Kentongan />
      </g>
      <g transform="translate(130 76) scale(0.72)">
        <Coffee />
      </g>
      {CARDS.map(({ card, angle }) => (
        <g key={card} transform={`rotate(${angle} 80 120) translate(64 37) scale(0.53)`}>
          <CardArt card={card} />
        </g>
      ))}
    </svg>
  );
}
