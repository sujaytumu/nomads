"use client";

import { useEffect, useMemo, useState } from "react";

type Item = { id: string; label: string; done: boolean; custom?: boolean };
type Section = { title: string; items: Item[] };

const KEY = "nomad_packing_v1";

const mk = (title: string, labels: string[]): Section => ({
  title,
  items: labels.map((label) => ({ id: `${title}:${label}`, label, done: false })),
});

const DEFAULTS = (): Section[] => [
  mk("Documents & money", ["Government photo ID", "Booking confirmation (screenshot too)", "Some cash for small shops", "UPI app set up and tested", "Emergency contact written down"]),
  mk("Clothes", ["Outfits for each day", "Comfortable walking shoes", "Light jacket or shawl", "Rain jacket or umbrella", "Sleepwear and underwear"]),
  mk("Health & toiletries", ["Personal medicines", "Basic first-aid kit", "Sunscreen and lip balm", "Hand sanitiser", "Toothbrush and toiletries", "Reusable water bottle"]),
  mk("Gadgets", ["Phone charger", "Power bank (fully charged)", "Earphones", "Offline maps downloaded", "Camera or spare storage"]),
];

function load(): Section[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.every((s) => s && typeof s.title === "string" && Array.isArray(s.items))) return parsed;
    }
  } catch {
    /* storage unavailable or corrupted: start fresh */
  }
  return DEFAULTS();
}

export default function PackingPage() {
  const [sections, setSections] = useState<Section[] | null>(null);
  const [draft, setDraft] = useState("");

  useEffect(() => setSections(load()), []);
  useEffect(() => {
    if (!sections) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(sections));
    } catch {
      /* storage full or blocked: the list still works until you leave */
    }
  }, [sections]);

  const { done, total } = useMemo(() => {
    const all = (sections || []).flatMap((s) => s.items);
    return { done: all.filter((i) => i.done).length, total: all.length };
  }, [sections]);

  if (!sections) return <div className="section py-8"><div className="h-8 w-48 animate-pulse rounded bg-slate-800" /></div>;

  const toggle = (sec: number, id: string) =>
    setSections(sections.map((s, i) => (i !== sec ? s : { ...s, items: s.items.map((it) => (it.id === id ? { ...it, done: !it.done } : it)) })));

  const remove = (sec: number, id: string) =>
    setSections(sections.map((s, i) => (i !== sec ? s : { ...s, items: s.items.filter((it) => it.id !== id) })));

  const addCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const label = draft.trim().slice(0, 80);
    if (!label) return;
    const idx = sections.findIndex((s) => s.title === "My items");
    const item: Item = { id: `c:${Date.now()}`, label, done: false, custom: true };
    setSections(idx >= 0 ? sections.map((s, i) => (i === idx ? { ...s, items: [...s.items, item] } : s)) : [...sections, { title: "My items", items: [item] }]);
    setDraft("");
  };

  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <div className="section py-8">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Packing checklist</h1>
      <p className="mt-1 text-sm text-slate-400">Tick things off as you pack. Your list is saved on this device and works offline.</p>

      <div className="mt-4" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Packing progress">
        <div className="flex justify-between text-xs text-slate-400">
          <span>{done} of {total} packed</span>
          <span>{pct}%</span>
        </div>
        <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-800">
          <div className="h-full bg-brand-600 transition-all" style={{ width: `${pct}%` }} />
        </div>
        {total > 0 && done === total && <p className="mt-2 text-sm text-emerald-400">All packed. Have a great trip!</p>}
      </div>

      <form onSubmit={addCustom} className="mt-4 flex gap-2">
        <input value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={80} placeholder="Add your own item…" aria-label="Add an item" className="min-w-0 flex-1 rounded-xl border-0 bg-slate-800 px-4 py-3 text-sm" />
        <button type="submit" className="btn btn-primary btn-sm">Add</button>
      </form>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {sections.map((sec, si) => (
          <section key={sec.title} className="card p-4">
            <h2 className="text-sm font-semibold">{sec.title}</h2>
            <ul className="mt-2 space-y-1">
              {sec.items.map((it) => (
                <li key={it.id} className="flex items-center gap-2">
                  <label className="flex min-h-[40px] flex-1 cursor-pointer items-center gap-3 text-sm">
                    <input type="checkbox" checked={it.done} onChange={() => toggle(si, it.id)} className="h-5 w-5 shrink-0" />
                    <span className={it.done ? "text-slate-500 line-through" : ""}>{it.label}</span>
                  </label>
                  {it.custom && (
                    <button type="button" onClick={() => remove(si, it.id)} aria-label={`Remove ${it.label}`} className="px-2 text-slate-500 hover:text-red-400">×</button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <button type="button" className="btn btn-secondary btn-sm mt-5" onClick={() => setSections(DEFAULTS())}>Start a new list</button>
    </div>
  );
}
