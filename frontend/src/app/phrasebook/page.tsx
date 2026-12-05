"use client";

import { useMemo, useState } from "react";

type Lang = "hi" | "te" | "ta";
type Phrase = { en: string; cat: string } & Record<Lang, { text: string; say: string }>;

const LANGS: { id: Lang; name: string; speech: string }[] = [
  { id: "hi", name: "Hindi", speech: "hi-IN" },
  { id: "te", name: "Telugu", speech: "te-IN" },
  { id: "ta", name: "Tamil", speech: "ta-IN" },
];

const P = (cat: string, en: string, hi: [string, string], te: [string, string], ta: [string, string]): Phrase => ({
  cat,
  en,
  hi: { text: hi[0], say: hi[1] },
  te: { text: te[0], say: te[1] },
  ta: { text: ta[0], say: ta[1] },
});

// Everyday travel phrases. "say" is a Roman-letter guide to pronunciation (approximate).
const PHRASES: Phrase[] = [
  P("Basics", "Hello", ["नमस्ते", "Namaste"], ["నమస్కారం", "Namaskaram"], ["வணக்கம்", "Vanakkam"]),
  P("Basics", "Thank you", ["धन्यवाद", "Dhanyavaad"], ["ధన్యవాదాలు", "Dhanyavaadaalu"], ["நன்றி", "Nandri"]),
  P("Basics", "Excuse me / Sorry", ["माफ़ कीजिए", "Maaf kijiye"], ["క్షమించండి", "Kshaminchandi"], ["மன்னிக்கவும்", "Mannikkavum"]),
  P("Basics", "Yes / No", ["हाँ / नहीं", "Haan / Nahin"], ["అవును / కాదు", "Avunu / Kaadu"], ["ஆம் / இல்லை", "Aam / Illai"]),
  P("Basics", "I don't understand", ["मुझे समझ नहीं आया", "Mujhe samajh nahin aaya"], ["నాకు అర్థం కాలేదు", "Naaku artham kaaledu"], ["எனக்குப் புரியவில்லை", "Enakku puriyavillai"]),
  P("Getting around", "Where is the bus stand?", ["बस स्टैंड कहाँ है?", "Bus stand kahaan hai?"], ["బస్టాండ్ ఎక్కడ ఉంది?", "Bus stand ekkada undi?"], ["பேருந்து நிலையம் எங்கே இருக்கிறது?", "Perundhu nilaiyam enge irukkiradhu?"]),
  P("Getting around", "Please stop here", ["यहाँ रोकिए", "Yahaan rokiye"], ["ఇక్కడ ఆపండి", "Ikkada aapandi"], ["இங்கே நிறுத்துங்கள்", "Inge nirutthungal"]),
  P("Getting around", "Where is the toilet?", ["शौचालय कहाँ है?", "Shauchaalay kahaan hai?"], ["టాయిలెట్ ఎక్కడ ఉంది?", "Toilet ekkada undi?"], ["கழிவறை எங்கே?", "Kazhivarai enge?"]),
  P("Food", "Water, please", ["पानी दीजिए", "Paani deejiye"], ["నీళ్ళు ఇవ్వండి", "Neellu ivvandi"], ["தண்ணீர் கொடுங்கள்", "Thanneer kodungal"]),
  P("Food", "Is this vegetarian?", ["क्या यह शाकाहारी है?", "Kya yah shaakaahaari hai?"], ["ఇది శాఖాహారమా?", "Idi shaakaahaaramaa?"], ["இது சைவமா?", "Idhu saivamaa?"]),
  P("Food", "Less spicy, please", ["कम मिर्च", "Kam mirch"], ["కారం తక్కువ", "Kaaram takkuva"], ["காரம் குறைவாக", "Kaaram kuraivaaga"]),
  P("Shopping", "How much is this?", ["यह कितने का है?", "Yah kitne ka hai?"], ["ఇది ఎంత?", "Idi enta?"], ["இது எவ்வளவு?", "Idhu evvalavu?"]),
  P("Shopping", "Too expensive, please reduce the price", ["बहुत महंगा है, थोड़ा कम कीजिए", "Bahut mehenga hai, thoda kam kijiye"], ["చాలా ఖరీదు, కొంచెం తగ్గించండి", "Chaala khareedu, konchem taggimchandi"], ["விலை அதிகம், கொஞ்சம் குறையுங்கள்", "Vilai adhigam, konjam kuraiyungal"]),
  P("Emergency", "I need help", ["मुझे मदद चाहिए", "Mujhe madad chaahiye"], ["నాకు సహాయం కావాలి", "Naaku sahaayam kaavaali"], ["எனக்கு உதவி வேண்டும்", "Enakku udhavi vendum"]),
  P("Emergency", "Please call a doctor", ["डॉक्टर को बुलाइए", "Doctor ko bulaaiye"], ["డాక్టర్‌ని పిలవండి", "Doctor ni pilavandi"], ["மருத்துவரை அழைக்கவும்", "Maruthuvarai azhaikkavum"]),
  P("Emergency", "Please call the police", ["पुलिस को बुलाइए", "Police ko bulaaiye"], ["పోలీసులను పిలవండి", "Police-lanu pilavandi"], ["காவல்துறையை அழைக்கவும்", "Kaavalthuraiyai azhaikkavum"]),
];

const CATS = ["All", ...Array.from(new Set(PHRASES.map((p) => p.cat)))];

export default function PhrasebookPage() {
  const [lang, setLang] = useState<Lang>("hi");
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return PHRASES.filter((p) => (cat === "All" || p.cat === cat) && (!s || p.en.toLowerCase().includes(s) || p[lang].say.toLowerCase().includes(s)));
  }, [q, cat, lang]);

  const speak = (text: string) => {
    try {
      const synth = window.speechSynthesis;
      if (!synth) return;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = LANGS.find((l) => l.id === lang)!.speech;
      u.rate = 0.9;
      synth.speak(u);
    } catch {
      /* sound isn't available on every device: the text is still shown */
    }
  };

  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied((c) => (c === key ? null : c)), 1200);
    } catch {
      /* clipboard blocked: ignore */
    }
  };

  const hasSpeech = typeof window !== "undefined" && "speechSynthesis" in window;

  return (
    <div className="section py-8">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Phrasebook</h1>
      <p className="mt-1 text-sm text-slate-400">Useful phrases for your trip. Works offline. Show the screen to someone if you can&apos;t say it.</p>

      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Language">
        {LANGS.map((l) => (
          <button key={l.id} type="button" role="tab" aria-selected={lang === l.id} onClick={() => setLang(l.id)} className={`btn btn-sm ${lang === l.id ? "btn-primary" : "btn-secondary"}`}>
            {l.name}
          </button>
        ))}
      </div>

      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a phrase…" aria-label="Search phrases" className="mt-3 w-full rounded-xl border-0 bg-slate-800 px-4 py-3 text-sm" />

      <div className="mt-3 flex flex-wrap gap-2">
        {CATS.map((c) => (
          <button key={c} type="button" onClick={() => setCat(c)} aria-pressed={cat === c} className={`rounded-full px-3 py-1 text-xs ${cat === c ? "bg-brand-600 text-white" : "bg-slate-800 text-slate-300"}`}>
            {c}
          </button>
        ))}
      </div>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {shown.map((p) => {
          const t = p[lang];
          const key = p.en + lang;
          return (
            <li key={key} className="card p-4">
              <p className="text-xs text-slate-400">{p.en}</p>
              <p className="mt-1 text-xl font-semibold leading-snug">{t.text}</p>
              <p className="text-sm text-slate-400">{t.say}</p>
              <div className="mt-3 flex gap-2">
                {hasSpeech && (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => speak(t.text)} aria-label={`Say "${p.en}" aloud`}>
                    🔊 Listen
                  </button>
                )}
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => copy(t.text, key)}>
                  {copied === key ? "Copied" : "Copy"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {shown.length === 0 && <p className="mt-6 text-sm text-slate-400">No phrase matches that. Try a different word.</p>}

      <p className="mt-6 text-xs text-slate-500">In an emergency anywhere in India, dial 112. Roman spellings are a rough pronunciation guide.</p>
    </div>
  );
}
