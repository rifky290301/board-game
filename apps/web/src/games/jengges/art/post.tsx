import type { SVGProps } from "react";

/** Things in and around the ronda post. */

/** A bamboo drum with a slit. Whoever closes a round hits it. */
export function Kentongan(props: SVGProps<SVGGElement>) {
  return (
    <g {...props}>
      <path d="M0-26V-18" stroke="#6b4a2a" strokeWidth={1.6} />
      <rect x={-7} y={-18} width={14} height={38} rx={5} fill="#b9813f" />
      <path d="M-7-13q0-5 5-5h2V20h-2q-5 0-5-5Z" fill="#d39c56" />
      <path d="M-7-9H7M-7 12H7" stroke="#8a5a2c" strokeWidth={1.4} />
      <rect x={-1.8} y={-5} width={4} height={14} rx={2} fill="#3a2414" />
      <path d="M11-16 15 12" stroke="#8a5a2c" strokeWidth={2.4} strokeLinecap="round" />
    </g>
  );
}

/** An oil lamp on a hook, with the light around it. */
export function Lamp({ glow, ...props }: { glow: string } & SVGProps<SVGGElement>) {
  return (
    <g {...props}>
      <circle cy={6} r={62} fill={`url(#${glow})`} />
      <path d="M0-26V-12" stroke="#4a3520" strokeWidth={1.4} />
      <path d="M-5-8a5 5 0 0 1 10 0" fill="none" stroke="#5f6672" strokeWidth={1.6} />
      <path d="M-7-7H7L9-2H-9Z" fill="#7a8290" />
      <path d="M-7-2H7C10 5 9 11 6 14H-6C-9 11-10 5-7-2Z" fill="#fff3c9" />
      <path d="M0 2c3 4 3.5 7 0 10-3.5-3-3-6 0-10Z" fill="#ff9d2e" />
      <path d="M-7 14H7l2 5H-9Z" fill="#7a8290" />
    </g>
  );
}

/** The gradient that the light of a lamp needs. */
export function LampGlow({ id, strength }: { id: string; strength: number }) {
  return (
    <radialGradient id={id}>
      <stop offset="0" stopColor="#ffdf8f" stopOpacity={strength} />
      <stop offset="0.45" stopColor="#ffc65c" stopOpacity={strength * 0.35} />
      <stop offset="1" stopColor="#ffc65c" stopOpacity={0} />
    </radialGradient>
  );
}

export function Coffee(props: SVGProps<SVGGElement>) {
  return (
    <g {...props}>
      <path d="M-3-16q-3-3 0-6t0-6M4-16q-3-3 0-6t0-6" fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={1.5} strokeLinecap="round" />
      <ellipse cy={9} rx={14} ry={3} fill="#e9e2d2" />
      <path d="M-8-13H8L6.5 8h-13Z" fill="#f3f6fb" fillOpacity={0.7} />
      <path d="M-7.5-8h15L6.5 8h-13Z" fill="#3e2112" />
      <path d="M-7.5-8h15" stroke="#9c6a40" strokeWidth={1.8} />
    </g>
  );
}

interface Sky {
  top: string;
  bottom: string;
  far: string;
  near: string;
  window: string;
}

/** By day it is dusk, when the watch begins. */
const DUSK: Sky = { top: "#4b5aa0", bottom: "#f3a35f", far: "#6a5a8c", near: "#453f6b", window: "#ffe39a" };
const NIGHT: Sky = { top: "#0b1230", bottom: "#27376b", far: "#1b274f", near: "#111a38", window: "#ffd166" };

const STARS = [[40, 22], [96, 44], [150, 16], [212, 38], [262, 20], [338, 30], [392, 52], [548, 18], [596, 46], [652, 26], [704, 50], [760, 20]] as const;

/** The village once, and mirrored on both sides so that it also fills the widest screens. */
const TILES = [undefined, "scale(-1 1)", "translate(1600 0) scale(-1 1)"];
const POLES = Array.from({ length: 9 }, (_, i) => -788 + i * 264);

/**
 * What you see from the mat: the village at night between the bamboo poles of the post. The
 * middle and the bottom stay visible on narrow screens.
 */
export function PostScene({ night, className }: { night: boolean; className?: string }) {
  const sky = night ? NIGHT : DUSK;
  return (
    <svg viewBox="-800 0 2400 160" preserveAspectRatio="xMidYMin slice" className={className} aria-hidden>
      <defs>
        <linearGradient id="jengges-sky" x2="0" y2="1">
          <stop offset="0" stopColor={sky.top} />
          <stop offset="1" stopColor={sky.bottom} />
        </linearGradient>
        <LampGlow id="jengges-glow" strength={night ? 0.95 : 0.6} />
      </defs>
      <rect x={-800} width={2400} height={160} fill="url(#jengges-sky)" />
      <circle cx={508} cy={42} r={15} fill={night ? "#f8ecc4" : "#ffd9a0"} />
      {night && <circle cx={501} cy={38} r={13} fill={sky.top} opacity={0.9} />}
      {TILES.map((transform) => (
        <g key={transform ?? "middle"} transform={transform}>
          <Village night={night} />
        </g>
      ))}

      {/* The post: a beam with a lamp and a kentongan, poles and a rail. */}
      <path d="M-800 0H1600V11H-800Z" fill="#5d3c20" />
      <path d="M-800 11H1600" stroke="#3c2512" strokeWidth={2} />
      {POLES.map((x) => (
        <g key={x}>
          <rect x={x - 6} y={0} width={12} height={160} fill="#a9783c" />
          <path d={`M${x - 3} 0V160`} stroke="#cf9d58" strokeWidth={2.5} />
          <path d={`M${x - 6} 44h12M${x - 6} 92h12`} stroke="#7a5226" strokeWidth={2} />
        </g>
      ))}
      <path d="M-800 138H1600" stroke="#8a5f2e" strokeWidth={8} />
      <path d="M-800 136H1600" stroke="#c08f4c" strokeWidth={2} />
      <Lamp glow="jengges-glow" transform="translate(400 37)" />
      <Kentongan transform="translate(304 38)" />
      <Coffee transform="translate(486 125)" />
    </svg>
  );
}

/** Stars, hills, houses with a light still on, and a few palms. */
function Village({ night }: { night: boolean }) {
  const sky = night ? NIGHT : DUSK;
  return (
    <>
      {night &&
        STARS.map(([x, y], i) => (
          <circle key={x} cx={x} cy={y} r={i % 3 === 0 ? 1.7 : 1.1} fill="#fff" className="animate-twinkle" style={{ animationDelay: `${-i * 1.3}s` }} />
        ))}
      <path d="M0 112Q90 62 190 100T400 84 590 98 800 74V160H0Z" fill={sky.far} />
      {[[86, 1], [236, 0.85], [560, 0.9], [700, 1.05]].map(([x, size]) => (
        <g key={x} transform={`translate(${x} 130) scale(${size})`} fill={sky.near}>
          <path d="M-34 0V-22H34V0ZM-44-20 0-46 44-20Z" />
          <rect x={-20} y={-16} width={11} height={10} fill={sky.window} />
          <rect x={9} y={-16} width={11} height={10} fill={sky.window} opacity={0.6} />
        </g>
      ))}
      {[[160, 1], [318, 0.8], [636, 1.1]].map(([x, size]) => (
        <g key={x} transform={`translate(${x} 132) scale(${size})`} fill="none" stroke={sky.near} strokeWidth={4} strokeLinecap="round">
          <path d="M0 0Q-4-30 3-58" />
          <path d="M3-58q-16-10-26 4M3-58q-8-18-22-15M3-58q6-18 21-14M3-58q16-9 26 6M3-58q3 8-4 18" strokeWidth={3.5} />
        </g>
      ))}
      <path d="M0 128Q200 116 400 126T800 122V160H0Z" fill={sky.near} />
    </>
  );
}
