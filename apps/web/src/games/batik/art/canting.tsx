import type { SVGProps } from "react";

/** The pen for hot wax, which marks who starts the next round. Fills a box of 40 x 40. */
export function CantingArt(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden {...props}>
      <g transform="translate(11 27) rotate(-42)">
        <path d="M9-1.9H31q2.2 0 2.2 1.9T31 1.9H9Z" fill="#a5642f" />
        <path d="M0-4.4H8.5q3 0 3 4.4t-3 4.4H0q-4-.9-4-4.4t4-4.4Z" fill="#e39a45" stroke="#8a4a1c" strokeWidth={1.1} />
        <path d="M-3.5 1.6q-4.6.2-5.2 4.6" fill="none" stroke="#8a4a1c" strokeWidth={1.8} strokeLinecap="round" />
      </g>
      <path d="M8.2 33.2q2.2 2.9 0 4.2-2.2-1.3 0-4.2Z" fill="#8a4a1c" />
    </svg>
  );
}
