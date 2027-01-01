/**
 * Light around whatever asks for attention. It goes behind that element, in the same
 * positioned parent. A few waves spread out first, and then it only breathes, so that it
 * does not distract from what there is to do. A new `key` starts the waves again.
 */
export function Aura() {
  return (
    <span className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
      <span className="absolute inset-0 animate-breathe rounded-md bg-aura shadow-[0_0_10px_3px_var(--aura),0_0_26px_6px_var(--aura)]" />
      <span className="absolute inset-0 animate-radiate rounded-xl shadow-[0_0_10px_5px_var(--aura)]" />
      <span className="absolute inset-0 animate-radiate rounded-xl shadow-[0_0_10px_5px_var(--aura)] [animation-delay:900ms]" />
    </span>
  );
}
