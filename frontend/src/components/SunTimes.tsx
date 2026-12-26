"use client";

import { useMemo } from "react";
import { coordsForCity, sunTimes } from "@/lib/sunTimes";

/** Sunrise, golden hour and sunset for the trip date. Works offline. */
export default function SunTimes({ tripDate, city }: { tripDate?: string | null; city?: string | null }) {
  const times = useMemo(() => {
    if (!tripDate) return null;
    const [lat, lng] = coordsForCity(city);
    return sunTimes(tripDate, lat, lng);
  }, [tripDate, city]);

  if (!times) return null;
  return (
    <section className="card space-y-3" aria-label="Daylight on your trip day">
      <div>
        <p className="eyebrow">Daylight</p>
        <h3 className="text-base font-semibold text-slate-100">Plan around the light</h3>
      </div>
      <div className="grid grid-cols-3 gap-2.5 text-center">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3">
          <p className="text-lg">🌅</p>
          <p className="text-sm font-semibold text-slate-100">{times.sunrise}</p>
          <p className="text-[11px] text-slate-400">Sunrise</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3">
          <p className="text-lg">📸</p>
          <p className="text-sm font-semibold text-slate-100">{times.goldenHour}</p>
          <p className="text-[11px] text-slate-400">Golden hour</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3">
          <p className="text-lg">🌇</p>
          <p className="text-sm font-semibold text-slate-100">{times.sunset}</p>
          <p className="text-[11px] text-slate-400">Sunset</p>
        </div>
      </div>
      <p className="text-xs text-slate-400">
        {times.daylightLabel} of daylight. Do outdoor spots and viewpoints before {times.goldenHour}, and keep the return
        journey in daylight where you can.
      </p>
    </section>
  );
}
