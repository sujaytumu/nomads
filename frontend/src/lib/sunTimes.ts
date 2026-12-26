/** Sunrise / sunset for a date and place, computed offline (NOAA algorithm). All times are IST. */

export interface SunTimes {
  sunrise: string; // "6:12 AM"
  sunset: string;
  goldenHour: string; // when the golden hour starts in the evening
  daylightHours: number;
  daylightLabel: string; // "11h 45m"
}

const CITY_COORDS: Record<string, [number, number]> = {
  hyderabad: [17.385, 78.4867],
  bengaluru: [12.9716, 77.5946],
  bangalore: [12.9716, 77.5946],
  chennai: [13.0827, 80.2707],
  mumbai: [19.076, 72.8777],
  delhi: [28.6139, 77.209],
  pune: [18.5204, 73.8567],
  kolkata: [22.5726, 88.3639],
  visakhapatnam: [17.6868, 83.2185],
  vizag: [17.6868, 83.2185],
  vijayawada: [16.5062, 80.648],
  goa: [15.2993, 74.124],
};
export const DEFAULT_COORDS: [number, number] = [17.385, 78.4867];

export function coordsForCity(city?: string | null): [number, number] {
  const key = (city || "").trim().toLowerCase();
  return CITY_COORDS[key] ?? DEFAULT_COORDS;
}

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/** Minutes after UTC midnight of the given UTC day, or null in polar day/night. */
function eventMinutesUtc(date: Date, lat: number, lng: number, sunrise: boolean, zenith = 90.833): number | null {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const dayOfYear = Math.floor((Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - start) / 86400000);
  const g = ((2 * Math.PI) / 365) * (dayOfYear - 1 + (12 - 12) / 24);
  const eqTime =
    229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl =
    0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) -
    0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const cosHa = Math.cos(rad(zenith)) / (Math.cos(rad(lat)) * Math.cos(decl)) - Math.tan(rad(lat)) * Math.tan(decl);
  if (cosHa > 1 || cosHa < -1) return null;
  const ha = deg(Math.acos(cosHa));
  return 720 - 4 * (lng + (sunrise ? ha : -ha)) - eqTime;
}

const fmt = (utcMinutes: number): string => {
  const ist = (((utcMinutes + 330) % 1440) + 1440) % 1440;
  const h24 = Math.floor(ist / 60);
  const m = Math.round(ist % 60);
  const hh = m === 60 ? (h24 + 1) % 24 : h24;
  const mm = m === 60 ? 0 : m;
  return `${hh % 12 === 0 ? 12 : hh % 12}:${String(mm).padStart(2, "0")} ${hh < 12 ? "AM" : "PM"}`;
};

/** `isoDate` is yyyy-mm-dd. Returns null for an invalid date. */
export function sunTimes(isoDate: string, lat: number, lng: number): SunTimes | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate || "");
  if (!m) return null;
  const date = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (Number.isNaN(date.getTime())) return null;
  const rise = eventMinutesUtc(date, lat, lng, true);
  const set = eventMinutesUtc(date, lat, lng, false);
  if (rise == null || set == null) return null;
  const daylight = set - rise;
  return {
    sunrise: fmt(rise),
    sunset: fmt(set),
    goldenHour: fmt(set - 60),
    daylightHours: Math.round((daylight / 60) * 10) / 10,
    daylightLabel: `${Math.floor(daylight / 60)}h ${Math.round(daylight % 60)}m`,
  };
}
