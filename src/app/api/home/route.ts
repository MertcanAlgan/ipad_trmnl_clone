import { createHash, timingSafeEqual } from "node:crypto";
import { saveHomeReading, toNumber } from "@/lib/home";

const hash = (s: string) => createHash("sha256").update(s).digest();

function authorized(req: Request) {
  const token = process.env.HOME_TOKEN;
  const given = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
  return !!token && !!given && timingSafeEqual(hash(given), hash(token));
}

/** Room temperature from a HomePod, sent by a Shortcut: { "temp": "22,5 °C", "humidity": "%45" } */
export async function POST(req: Request) {
  if (!authorized(req)) return Response.json({ error: "unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as { temp?: unknown; humidity?: unknown } | null;
  const temp = toNumber(body?.temp);
  const humidity = toNumber(body?.humidity);
  if (temp === undefined || temp < -20 || temp > 60) {
    return Response.json({ error: "temp must be between -20 and 60 °C" }, { status: 400 });
  }

  const valid = humidity !== undefined && humidity >= 0 && humidity <= 100;
  saveHomeReading({ temp, humidity: valid ? humidity : undefined, at: Date.now() });
  return Response.json({ ok: true });
}
