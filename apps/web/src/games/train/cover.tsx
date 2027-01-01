import { CardScene } from "./card-scene";

/** The fast train from the wild cards, because its rainbow has the colours of every route. */
export function Cover({ className }: { className?: string }) {
  return <CardScene card="loco" className={className} />;
}
