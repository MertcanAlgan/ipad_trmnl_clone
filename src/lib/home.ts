export type HomeReading = { temp: number; humidity?: number; at: number };

const MAX_AGE = 12 * 3600e3; // an older reading says nothing about the room now

// Kept in memory: a restart clears it until the next reading arrives.
const store = globalThis as typeof globalThis & { __homeReading?: HomeReading };

/** Accepts 22.5, "22,5 °C" or "%45", as Shortcuts sends values in the device's language. */
export function toNumber(value: unknown): number | undefined {
  const m = /-?\d+(?:[.,]\d+)?/.exec(String(value ?? "").replace("−", "-"));
  return m ? Number(m[0].replace(",", ".")) : undefined;
}

export function saveHomeReading(reading: HomeReading) {
  store.__homeReading = reading;
}

export function getHomeReading(now = Date.now()): HomeReading | null {
  const r = store.__homeReading;
  return r && now - r.at < MAX_AGE ? r : null;
}
