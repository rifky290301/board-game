"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";

/** For whoever walked out of a room that still has a seat for them. */
export function BackToRoom({ code }: { code: string }) {
  const { t } = useI18n();
  return (
    <Link href={`/room/${code}`} className="rounded-lg bg-primary px-4 py-3 font-bold text-primary-foreground">
      {t.home.backToRoom(code)}
    </Link>
  );
}
