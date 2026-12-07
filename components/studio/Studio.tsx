"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ageBand, type AgeBand, type Gender, type IconId, type Mode, type MomentId, type SceneId, type SheetSpec } from "@/lib/sheet/types";
import { cleanLineArt, normalizePhoto } from "@/lib/lineart";
import { Sheet } from "@/components/sheet/Sheet";
import { IconSvg } from "@/components/sheet/Icon";
import { Glyph } from "./Glyph";

const MODES: { id: Mode; title: string; desc: string; glyph: string }[] = [
  { id: "photo", title: "דף צביעה אישי מתמונה", desc: "התמונה הופכת לדף צביעה בקווים נקיים", glyph: "photo" },
  { id: "hero", title: "הילד כגיבור בסצנה", desc: "בוחרים עולם, והילד במרכז ההרפתקה", glyph: "hero" },
  { id: "play", title: "דף פעילות ורגעי שקט", desc: "צביעה ומשימות קטנות שמתאימות לגיל", glyph: "play" },
  { id: "moment", title: "חבילת הכנה לרגע חדש", desc: "מתכוננים יחד לרופא, לגן, לטיול או לאח חדש", glyph: "moment" },
];

const SCENES: { id: SceneId; label: string; icon: IconId }[] = [
  { id: "space", label: "אסטרונאוט בחלל", icon: "rocket" },
  { id: "forest", label: "יער קסום", icon: "tree" },
  { id: "firefighter", label: "כבאות והצלה", icon: "flame" },
  { id: "soccer", label: "כדורגל", icon: "ball" },
  { id: "custom", label: "נושא משלך", icon: "star" },
];

const MOMENTS: { id: MomentId; label: string; icon: IconId }[] = [
  { id: "dentist", label: "ביקור אצל רופא שיניים", icon: "tooth" },
  { id: "kindergarten", label: "יום ראשון בגן / בבית הספר", icon: "bag" },
  { id: "trip", label: "נסיעה או טיול ארוך", icon: "suitcase" },
  { id: "sibling", label: "אח או אחות חדשים", icon: "baby" },
];

const AGES = [2, 3, 4, 5, 6, 7, 8, 9, 10];

const BAND_COPY: Record<AgeBand, string> = {
  toddler: "קווים עבים, שטחים גדולים ומשימות זיהוי פשוטות",
  preschool: "פרטים בינוניים, מבוכים קטנים, ספירה וחיבור זוגות",
  school: "פרטים עדינים, כתיבת אותיות ומילים, סדרות והיגיון",
};

function StepCard({ n, title, hint, children }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-ink-200/70 bg-white p-5 shadow-soft sm:p-6">
      <div className="mb-4 flex items-baseline gap-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage-100 text-sm font-semibold text-sage-700">{n}</span>
        <div>
          <h2 className="text-lg font-semibold text-ink-900">{title}</h2>
          {hint && <p className="mt-0.5 text-sm text-ink-500">{hint}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

function Chip({ active, onClick, children, className = "" }: { active: boolean; onClick: () => void; children: React.ReactNode; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-4 py-2 text-[15px] transition ${
        active ? "border-sage-600 bg-sage-600 text-white shadow-sm" : "border-ink-200 bg-white text-ink-700 hover:border-sage-300 hover:bg-sage-50"
      } ${className}`}
    >
      {children}
    </button>
  );
}

function OptionTile({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: IconId; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex items-center gap-3 rounded-2xl border px-3 py-2.5 text-start text-[15px] transition ${
        active ? "border-sage-500 bg-sage-50 text-ink-900 ring-1 ring-sage-500" : "border-ink-200 bg-white text-ink-700 hover:border-sage-300"
      }`}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white">
        <IconSvg id={icon} stroke={6} className="h-7 w-7" />
      </span>
      <span className="leading-tight">{label}</span>
    </button>
  );
}

type ProviderInfo = { configured: false } | { configured: true; provider: string; label: string; model: string };

function Spinner({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`animate-spin ${className}`} aria-hidden>
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
      <path d="M21 12a9 9 0 00-9-9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function SetupNotice() {
  return (
    <div className="mb-8 rounded-3xl border border-amber-200 bg-amber-50/70 p-5 text-[15px] leading-relaxed text-ink-800 sm:p-6 print:hidden">
      <p className="font-semibold text-ink-900">עוד צעד אחד: לחבר מודל תמונות</p>
      <p className="mt-1 text-ink-600">כל דף נוצר על ידי מודל AI מתוך התמונה שלך. כדי שזה יעבוד צריך מפתח API של OpenAI או של Google Gemini:</p>
      <p className="mt-3 font-medium text-ink-800">באתר שפורסם ב-Vercel:</p>
      <ol className="mt-1 list-decimal space-y-1 pe-1 ps-5 text-ink-700">
        <li>בפרויקט ב-Vercel: <b>Settings</b> ← <b>Environment Variables</b></li>
        <li>Key: <code dir="ltr" className="rounded bg-white px-1.5 py-0.5 text-sm">GEMINI_API_KEY</code> (או <code dir="ltr" className="rounded bg-white px-1.5 py-0.5 text-sm">OPENAI_API_KEY</code>) · Value: המפתח שלך · <b>Save</b></li>
        <li>בלשונית <b>Deployments</b>: שלוש הנקודות ⋯ ליד הפרסום העליון ← <b>Redeploy</b></li>
      </ol>
      <p className="mt-3 font-medium text-ink-800">בהרצה על המחשב:</p>
      <ol className="mt-1 list-decimal space-y-1 pe-1 ps-5 text-ink-700">
        <li>מעתיקים את <code dir="ltr" className="rounded bg-white px-1.5 py-0.5 text-sm">.env.example</code> לקובץ <code dir="ltr" className="rounded bg-white px-1.5 py-0.5 text-sm">.env.local</code> ומדביקים בו את המפתח</li>
        <li>מפעילים מחדש את השרת (<code dir="ltr" className="rounded bg-white px-1.5 py-0.5 text-sm">npm run dev</code>)</li>
      </ol>
      <p className="mt-3 text-sm text-ink-500">ההסבר המלא, כולל איפה מוציאים מפתח, נמצא בקובץ README.md.</p>
    </div>
  );
}

export default function Studio() {
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [childName, setChildName] = useState("");
  const [gender, setGender] = useState<Gender>("neutral");
  const [age, setAge] = useState(4);
  const [mode, setMode] = useState<Mode>("photo");
  const [scene, setScene] = useState<SceneId>("space");
  const [customTheme, setCustomTheme] = useState("");
  const [moment, setMoment] = useState<MomentId>("dentist");

  const [spec, setSpec] = useState<SheetSpec | null>(null);
  const [loading, setLoading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [provider, setProvider] = useState<ProviderInfo | null>(null);
  const [lastKey, setLastKey] = useState<string | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const band = ageBand(age);

  useEffect(() => {
    fetch("/api/generate")
      .then((r) => r.json())
      .then(setProvider)
      .catch(() => setProvider({ configured: false }));
  }, []);

  // Elapsed-time counter while the image model works.
  useEffect(() => {
    if (!loading) return;
    setElapsed(0);
    const t = setInterval(() => setElapsed((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, [loading]);

  const onFile = useCallback(async (file?: File | null) => {
    if (!file) return;
    setPhotoError(null);
    if (!file.type.startsWith("image/")) { setPhotoError("אפשר להעלות רק קובץ תמונה."); return; }
    try {
      setPhoto(await normalizePhoto(file));
    } catch {
      setPhotoError("לא הצלחנו לפתוח את הקובץ. נסי תמונה בפורמט JPG או PNG.");
    }
  }, []);

  const settingsKey = JSON.stringify([photo?.length, photo?.slice(-64), childName.trim(), gender, age, mode, scene, customTheme.trim(), moment]);
  const dirty = spec !== null && lastKey !== settingsKey;
  const configured = provider?.configured === true;
  const canGenerate = !!photo && configured && !(mode === "hero" && scene === "custom" && !customTheme.trim());

  const generate = useCallback(async (opts: { scroll?: boolean } = {}) => {
    if (!photo) return;
    setLoading(true);
    setError(null);
    if (opts.scroll && window.matchMedia("(max-width: 1023px)").matches) {
      setTimeout(() => previewRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    }
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode, age, childName: childName.trim() || undefined, gender,
          scene, customTheme: customTheme.trim() || undefined, moment,
          photo,
          seed: Math.floor(Math.random() * 1e9),
        }),
      });
      const json = await res.json().catch(() => ({ error: "השרת החזיר תשובה לא צפויה" }));
      if (!res.ok) throw new Error(json.error || "משהו השתבש");
      const next = json as SheetSpec;
      // Clean the model output into crisp black-and-white for printing.
      next.pages = await Promise.all(
        next.pages.map(async (p) => (p.art ? { ...p, art: { ...p.art, src: await cleanLineArt(p.art.src).catch(() => p.art!.src) } } : p)),
      );
      setSpec(next);
      setLastKey(settingsKey);
    } catch (e) {
      setError(e instanceof Error ? e.message : "משהו השתבש, נסי שוב");
    } finally {
      setLoading(false);
    }
  }, [mode, age, childName, gender, scene, customTheme, moment, photo, settingsKey]);

  const who = childName.trim() || (gender === "girl" ? "הילדה" : "הילד");
  const progress =
    elapsed < 6 ? "שולחים את התמונה למודל…" : elapsed < 25 ? `מציירים את ${who} בקווים נקיים…` : elapsed < 60 ? "מוסיפים פרטים ומסדרים את הדף…" : "עוד רגע… מודלים של תמונות לוקחים לפעמים עד דקה וחצי";

  return (
    <div className="min-h-screen">
      {/* top bar */}
      <header className="print:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-600 text-white">
              <Glyph name="moment" className="h-5 w-5" />
            </span>
            <span className="text-xl font-bold tracking-tight text-ink-900" dir="ltr">
              ai<span className="text-sage-600">Mom</span>
            </span>
          </div>
          {configured && (
            <span className="flex items-center gap-1.5 rounded-full border border-ink-200 bg-white px-3 py-1 text-xs text-ink-500">
              <span className="h-1.5 w-1.5 rounded-full bg-sage-500" />
              מחובר ל-{provider.label}
            </span>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 print:m-0 print:max-w-none print:p-0">
        <div className="mb-8 max-w-2xl print:hidden">
          <h1 className="text-3xl font-bold leading-tight text-ink-900 sm:text-4xl">
            דף צביעה אישי לילד שלך,
            <br />
            <span className="text-sage-600">מוכן להדפסה תוך דקה.</span>
          </h1>
          <p className="mt-3 text-[17px] leading-relaxed text-ink-600">
            מעלים תמונה, בוחרים גיל ומה מכינים – ומקבלים דף A4 נקי, עם צביעה ומשימות שמתאימות בדיוק לשלב שבו הילד נמצא.
          </p>
        </div>

        {provider && !provider.configured && <SetupNotice />}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] print:block">
          {/* ---------- form ---------- */}
          <div className="space-y-5 print:hidden">
            <StepCard n={1} title="תמונה של הילד" hint="תמונה ברורה, פנים קדימה, הילד לבד בתמונה – ככה הדמות בדף תהיה הכי דומה">
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
              {photo ? (
                <div className="flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo} alt="התמונה שהועלתה" className="h-24 w-24 rounded-2xl object-cover ring-1 ring-ink-200" />
                  <div className="flex flex-col gap-1.5 text-sm">
                    <button type="button" onClick={() => fileRef.current?.click()} className="text-start font-medium text-sage-700 hover:underline">החלפת תמונה</button>
                    <button type="button" onClick={() => setPhoto(null)} className="text-start text-ink-500 hover:underline">הסרה</button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => { e.preventDefault(); setDragging(false); onFile(e.dataTransfer.files?.[0]); }}
                  className={`flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-9 text-center transition ${
                    dragging ? "border-sage-500 bg-sage-50" : "border-ink-200 bg-ink-50/60 hover:border-sage-400 hover:bg-sage-50/60"
                  }`}
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-sage-600 shadow-soft">
                    <Glyph name="upload" />
                  </span>
                  <span className="text-[16px] font-medium text-ink-800">גררי לכאן תמונה, או לחצי לבחירה</span>
                  <span className="text-sm text-ink-500">JPG או PNG · מהטלפון או מהמחשב</span>
                </button>
              )}
              {photoError && <p className="mt-3 text-sm text-red-700">{photoError}</p>}
              <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-500">
                <Glyph name="lock" className="h-3.5 w-3.5" />
                {configured ? `התמונה נשלחת ל-${provider.label} רק לצורך יצירת הדף, ולא נשמרת אצלנו.` : "התמונה נשלחת למודל התמונות רק לצורך יצירת הדף, ולא נשמרת אצלנו."}
              </p>
            </StepCard>

            <StepCard n={2} title="על הילד">
              <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
                <label className="block">
                  <span className="mb-1.5 block text-sm text-ink-600">שם (לא חובה)</span>
                  <input
                    value={childName}
                    onChange={(e) => setChildName(e.target.value.slice(0, 20))}
                    placeholder="למשל: נועה"
                    className="w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-[16px] outline-none transition placeholder:text-ink-300 focus:border-sage-500 focus:ring-2 focus:ring-sage-100"
                  />
                </label>
                <div>
                  <span className="mb-1.5 block text-sm text-ink-600">פנייה בדף</span>
                  <div className="flex gap-2">
                    <Chip active={gender === "boy"} onClick={() => setGender(gender === "boy" ? "neutral" : "boy")}>בן</Chip>
                    <Chip active={gender === "girl"} onClick={() => setGender(gender === "girl" ? "neutral" : "girl")}>בת</Chip>
                  </div>
                </div>
              </div>
              <div className="mt-5">
                <span className="mb-2 block text-sm text-ink-600">גיל</span>
                <div className="flex flex-wrap gap-2">
                  {AGES.map((a) => (
                    <Chip key={a} active={age === a} onClick={() => setAge(a)} className="min-w-[3rem]">{a === 10 ? "10+" : a}</Chip>
                  ))}
                </div>
                <p className="mt-3 rounded-xl bg-sage-50 px-3.5 py-2.5 text-sm text-sage-800">
                  <span className="font-semibold">בגיל {age === 10 ? "10+" : age}: </span>
                  {BAND_COPY[band]}
                </p>
              </div>
            </StepCard>

            <StepCard n={3} title="מה נכין היום?">
              <div className="grid gap-3 sm:grid-cols-2">
                {MODES.map((m) => {
                  const active = mode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMode(m.id)}
                      aria-pressed={active}
                      className={`group flex items-start gap-3 rounded-2xl border p-4 text-start transition ${
                        active ? "border-sage-500 bg-sage-50/70 ring-1 ring-sage-500" : "border-ink-200 bg-white hover:border-sage-300 hover:bg-sage-50/40"
                      }`}
                    >
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${active ? "bg-sage-600 text-white" : "bg-sage-50 text-sage-600"}`}>
                        <Glyph name={m.glyph} />
                      </span>
                      <span>
                        <span className="block font-semibold leading-snug text-ink-900">{m.title}</span>
                        <span className="mt-1 block text-sm leading-snug text-ink-500">{m.desc}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {(mode === "hero" || mode === "play") && (
                <div className="mt-5 animate-fade-up">
                  <span className="mb-2 block text-sm text-ink-600">{mode === "hero" ? "באיזה עולם ההרפתקה?" : "נושא הדף"}</span>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {SCENES.filter((s) => mode === "hero" || s.id !== "custom").map((s) => (
                      <OptionTile key={s.id} active={scene === s.id} onClick={() => setScene(s.id)} icon={s.icon} label={s.label} />
                    ))}
                  </div>
                  {mode === "hero" && scene === "custom" && (
                    <input
                      value={customTheme}
                      onChange={(e) => setCustomTheme(e.target.value.slice(0, 40))}
                      placeholder="למשל: פיראטים באי המטמון"
                      className="mt-3 w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-[16px] outline-none placeholder:text-ink-300 focus:border-sage-500 focus:ring-2 focus:ring-sage-100"
                    />
                  )}
                </div>
              )}

              {mode === "moment" && (
                <div className="mt-5 animate-fade-up">
                  <span className="mb-2 block text-sm text-ink-600">לאיזה רגע מתכוננים?</span>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {MOMENTS.map((m) => (
                      <OptionTile key={m.id} active={moment === m.id} onClick={() => setMoment(m.id)} icon={m.icon} label={m.label} />
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-ink-500">החבילה כוללת שני דפים: סצנה לצביעה, ודף הכנה עם רגשות ומשימות.</p>
                </div>
              )}

            </StepCard>

            <div className="sticky bottom-4 z-10 lg:static">
              <button
                type="button"
                disabled={!canGenerate || loading}
                onClick={() => generate({ scroll: true })}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sage-600 px-6 py-4 text-lg font-semibold text-white shadow-lift transition hover:bg-sage-700 disabled:cursor-not-allowed disabled:bg-ink-300 disabled:shadow-none"
              >
                {loading ? <><Spinner /> יוצרים את הדף…</> : spec ? "צרי דף חדש" : "צרי את הדף"}
              </button>
              {!photo && <p className="mt-2 text-center text-sm text-ink-500">כדי ליצור דף צריך קודם להעלות תמונה של הילד</p>}
              {photo && provider && !configured && <p className="mt-2 text-center text-sm text-ink-500">צריך לחבר מפתח API לפני שאפשר ליצור דפים (הסבר למעלה)</p>}
              {dirty && !loading && <p className="mt-2 text-center text-sm text-sage-700">שינית הגדרות – לחצי ״צרי דף חדש״ כדי ליצור את הדף מחדש</p>}
              {error && <p className="mt-2 whitespace-pre-line break-words rounded-xl bg-red-50 px-3 py-2 text-center text-sm leading-relaxed text-red-800">{error}</p>}
            </div>
          </div>

          {/* ---------- preview ---------- */}
          <div ref={previewRef} className="scroll-mt-4 lg:sticky lg:top-6 lg:self-start print:static">
            <div className="rounded-3xl border border-ink-200/70 bg-ink-100/60 p-4 sm:p-6 print:border-0 print:bg-transparent print:p-0">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
                <div>
                  <h2 className="font-semibold text-ink-900">תצוגה לפני הדפסה</h2>
                  <p className="text-sm text-ink-500">A4 · שחור־לבן{spec && spec.pages.length > 1 ? ` · ${spec.pages.length} דפים` : ""}</p>
                </div>
                {spec && !loading && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => generate()}
                      disabled={loading}
                      className="flex items-center gap-1.5 rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm font-medium text-ink-700 transition hover:border-sage-300 disabled:opacity-50"
                    >
                      <Glyph name="refresh" className="h-4 w-4" />
                      גרסה אחרת
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="flex items-center gap-1.5 rounded-xl bg-sage-600 px-4 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:bg-sage-700"
                    >
                      <Glyph name="print" className="h-4 w-4" />
                      הורד / הדפס דף
                    </button>
                  </div>
                )}
              </div>

              {loading ? (
                <div className="mx-auto flex aspect-[210/297] max-w-[560px] flex-col items-center justify-center rounded-sm bg-white px-10 text-center shadow-soft print:hidden">
                  <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-50 text-sage-600">
                    <Spinner className="h-7 w-7" />
                  </span>
                  <p className="text-lg font-semibold text-ink-800">{progress}</p>
                  <p className="mt-2 text-sm text-ink-500">{elapsed} שניות · בדרך כלל 20–60 שניות</p>
                  <div className="mt-6 h-1 w-48 overflow-hidden rounded-full bg-ink-100">
                    <div className="h-full rounded-full bg-sage-500 transition-all duration-1000" style={{ width: `${Math.min(95, (elapsed / 60) * 100)}%` }} />
                  </div>
                </div>
              ) : spec ? (
                <div className="mx-auto max-w-[560px] print:max-w-none">
                  <Sheet spec={spec} />
                </div>
              ) : (
                <div className="mx-auto flex aspect-[210/297] max-w-[560px] flex-col items-center justify-center rounded-sm bg-white px-10 text-center shadow-soft print:hidden">
                  <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-50 text-sage-600">
                    <Glyph name="print" className="h-7 w-7" />
                  </span>
                  <p className="text-lg font-semibold text-ink-800">הדף שלך יופיע כאן</p>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink-500">
                    העלי תמונה, בחרי גיל ומה מכינים, ולחצי על ״צרי את הדף״. הדמות בדף תצויר מתוך התמונה – עם הפנים, השיער והבגדים של הילד.
                  </p>
                </div>
              )}

              {spec && !loading && (
                <p className="mt-4 text-center text-xs text-ink-500 print:hidden">
                  לשמירה כקובץ: בחלון ההדפסה בחרי ״שמירה כ־PDF״. מומלץ להדפיס ב־100% ללא שוליים.
                </p>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-ink-200/70 py-6 text-center text-xs text-ink-400 print:hidden">
        aiMom · דפים שקטים לרגעים קטנים
      </footer>
    </div>
  );
}
