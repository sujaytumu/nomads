"use client";

import { useMemo } from "react";
import { knowBeforeYouGo, type TipInput } from "@/lib/knowBeforeYouGo";

/** Practical tips for this trip: what to carry, what to watch for, how to stay in touch. */
export default function KnowBeforeYouGo({ trip }: { trip: TipInput }) {
  const tips = useMemo(
    () => knowBeforeYouGo(trip),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [trip.interest, trip.travelMode, trip.groupSize, trip.pickupRequired, trip.tripDate]
  );
  return (
    <section className="card space-y-3" aria-label="Know before you go">
      <div>
        <p className="eyebrow">Know before you go</p>
        <h3 className="text-base font-semibold text-slate-100">Tips for this trip</h3>
      </div>
      <ul className="space-y-2">
        {tips.map((t) => (
          <li key={t.text} className="flex gap-3 text-sm text-slate-300">
            <span aria-hidden className="text-base leading-5">{t.icon}</span>
            <span>{t.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
