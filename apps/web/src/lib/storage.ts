/** localStorage that keeps working (without remembering) when it is blocked. */
function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private mode or full storage: the game still works in this tab.
  }
}

const SESSIONS_KEY = "kj:sessions";
const NAME_KEY = "kj:name";
const MUTED_KEY = "kj:muted";
const MAX_SESSIONS = 5;

function readSessions(): [code: string, token: string][] {
  try {
    const value: unknown = JSON.parse(read(SESSIONS_KEY) ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

/** Seat tokens by room code, so that a reload returns to the same seat. */
export const sessions = {
  get: (code: string) => readSessions().find(([c]) => c === code)?.[1] ?? null,
  set(code: string, token: string) {
    const others = readSessions().filter(([c]) => c !== code);
    write(SESSIONS_KEY, JSON.stringify([[code, token], ...others].slice(0, MAX_SESSIONS)));
  },
  remove(code: string) {
    write(SESSIONS_KEY, JSON.stringify(readSessions().filter(([c]) => c !== code)));
  },
};

export const savedName = {
  get: () => read(NAME_KEY) ?? "",
  set: (name: string) => write(NAME_KEY, name),
};

export const savedMuted = {
  get: () => read(MUTED_KEY) === "1",
  set: (muted: boolean) => write(MUTED_KEY, muted ? "1" : "0"),
};
