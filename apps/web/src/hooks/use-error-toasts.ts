"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";

/** Shows problems reported by the game server. */
export function useErrorToasts() {
  const { t } = useI18n();
  useEffect(() => gameClient.onError((code) => void toast.error(t.errors[code], { id: code })), [t]);
}
