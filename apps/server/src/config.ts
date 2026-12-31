import { DEFAULT_PACE } from "./room";

const list = (value: string | undefined) =>
  (value ?? "").split(",").map((item) => item.trim()).filter(Boolean);

export const config = {
  port: Number(process.env.PORT ?? 3001),
  /** Empty allows every origin, which is only meant for development. */
  allowedOrigins: list(process.env.ALLOWED_ORIGINS),
  /** Read the client address from X-Forwarded-For. Only safe behind your own proxy. */
  trustProxy: process.env.TRUST_PROXY === "true",
  maxRooms: Number(process.env.MAX_ROOMS ?? 500),
  pace: {
    ...DEFAULT_PACE,
    botDelayMs: Number(process.env.BOT_DELAY_MS ?? DEFAULT_PACE.botDelayMs),
  },
};
