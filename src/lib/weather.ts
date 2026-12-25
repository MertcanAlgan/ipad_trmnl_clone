import { config } from "./config";
import { parts } from "./date";

export type WeatherIcon = "sun" | "part" | "cloud" | "rain" | "snow" | "storm" | "fog";

export type WeatherDay = { date: string; icon: WeatherIcon; max: number; min: number };
export type Weather = {
  city: string;
  source: "MGM" | "Open-Meteo";
  current: { temp: number; feels: number; wind: number; icon: WeatherIcon; label: string };
  days: WeatherDay[];
};

const LABELS: Record<WeatherIcon, string> = {
  sun: "Açık",
  part: "Parçalı bulutlu",
  cloud: "Bulutlu",
  rain: "Yağmurlu",
  snow: "Karlı",
  storm: "Fırtınalı",
  fog: "Sisli",
};

/** WMO weather interpretation codes → icon. */
function icon(code: number): WeatherIcon {
  if (code === 0) return "sun";
  if (code <= 2) return "part";
  if (code === 3) return "cloud";
  if (code === 45 || code === 48) return "fog";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 95) return "storm";
  return "rain";
}

type OpenMeteo = {
  current: { temperature_2m: number; apparent_temperature: number; wind_speed_10m: number; weather_code: number };
  daily: { time: string[]; weather_code: number[]; temperature_2m_max: number[]; temperature_2m_min: number[] };
};

async function getOpenMeteo(): Promise<Weather> {
  const { lat, lon, city } = config.weather;
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Europe%2FIstanbul&forecast_days=7`;
  const res = await fetch(url, { next: { revalidate: 1800 } });
  if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);
  const data = (await res.json()) as OpenMeteo;
  const ci = icon(data.current.weather_code);
  return {
    city,
    source: "Open-Meteo",
    current: {
      temp: Math.round(data.current.temperature_2m),
      feels: Math.round(data.current.apparent_temperature),
      wind: Math.round(data.current.wind_speed_10m),
      icon: ci,
      label: LABELS[ci],
    },
    days: data.daily.time.map((date, i) => ({
      date,
      icon: icon(data.daily.weather_code[i]),
      max: Math.round(data.daily.temperature_2m_max[i]),
      min: Math.round(data.daily.temperature_2m_min[i]),
    })),
  };
}

/* ---------- MGM (Meteoroloji Genel Müdürlüğü) ----------
 * Unofficial endpoints behind mgm.gov.tr. They need an mgm.gov.tr Origin header.
 * Gives current conditions, today and 5 more days; the 7th day is filled from Open-Meteo.
 */
const MGM = "https://servis.mgm.gov.tr/web";
const mgmHeaders = { Origin: "https://www.mgm.gov.tr", Referer: "https://www.mgm.gov.tr/", "User-Agent": "Mozilla/5.0 (ipad-panel)" };

async function mgm<T>(path: string): Promise<T> {
  const res = await fetch(`${MGM}${path}`, { headers: mgmHeaders, next: { revalidate: 1800 } });
  if (!res.ok) throw new Error(`MGM ${path} ${res.status}`);
  return (await res.json()) as T;
}

/** MGM weather event codes → icon. */
function mgmIcon(code = ""): WeatherIcon {
  const c = code.toUpperCase();
  if (c === "A") return "sun";
  if (c === "AB" || c === "PB") return "part";
  if (c === "SCK") return "sun"; // hot
  if (["CB", "SGK", "R", "GKR", "KKR"].includes(c)) return "cloud"; // overcast, cold, windy
  if (["SIS", "PUS", "DMN", "TOZ", "KF"].includes(c)) return "fog";
  if (c.includes("GSY") || c === "KGY" || c === "MSY") return "storm";
  if (c.includes("K") && c !== "KY" && c !== "KSY") return "snow"; // K, HKY, KKY (sleet → snow icon), YKY...
  return "rain"; // Y, HY, KY, SY, HSY, KSY, ...
}

type MgmMerkez = { merkezId: number; gunlukTahminIstNo: number; sondurumIstNo: number };
type MgmSonDurum = { sicaklik: number; hissedilenSicaklik?: number; ruzgarHiz?: number; hadiseKodu?: string };
type MgmGunluk = Record<string, string | number>;

async function getMgm(fallbackDays: WeatherDay[]): Promise<Weather> {
  const { city } = config.weather;
  const district = process.env.WEATHER_DISTRICT ?? "Çankaya";
  const [merkez] = await mgm<MgmMerkez[]>(`/merkezler?il=${encodeURIComponent(city)}&ilce=${encodeURIComponent(district)}`);
  if (!merkez) throw new Error("MGM: merkez bulunamadı");

  const [[son], [gun]] = await Promise.all([
    mgm<MgmSonDurum[]>(`/sondurumlar?merkezid=${merkez.merkezId}`),
    mgm<MgmGunluk[]>(`/tahminler/gunluk?istno=${merkez.gunlukTahminIstNo}`),
  ]);
  if (!son || !gun) throw new Error("MGM: veri yok");

  const days: WeatherDay[] = [];
  const today = parts(new Date()).key;
  for (let i = 0; i <= 5; i++) { // Gun0 is today, Gun1 tomorrow
    const date = String(gun[`tarihGun${i}`] ?? "").slice(0, 10);
    const max = Number(gun[`enYuksekGun${i}`]);
    const min = Number(gun[`enDusukGun${i}`]);
    if (!date || date < today || !(max > -100) || !(min > -100)) continue; // MGM writes -9999 for "no data"
    days.push({ date, icon: mgmIcon(String(gun[`hadiseGun${i}`] ?? "")), max: Math.round(max), min: Math.round(min) });
  }
  if (!days.length) throw new Error("MGM: tahmin yok");
  const last = days[days.length - 1].date;
  days.push(...fallbackDays.filter((d) => d.date > last).slice(0, 7 - days.length));

  const icon = mgmIcon(son.hadiseKodu);
  return {
    city,
    source: "MGM",
    current: {
      temp: Math.round(son.sicaklik),
      feels: Math.round(son.hissedilenSicaklik ?? son.sicaklik),
      wind: Math.round(son.ruzgarHiz ?? 0),
      icon,
      label: LABELS[icon],
    },
    days,
  };
}

/** MGM first (official Turkish forecast), Open-Meteo as fallback and for the 7th day. */
export async function getWeather(): Promise<Weather> {
  const open = await getOpenMeteo().catch((e) => {
    console.error(e);
    return null;
  });
  try {
    return await getMgm(open?.days ?? []);
  } catch (e) {
    console.error(e);
    if (open) return open;
    throw e;
  }
}
