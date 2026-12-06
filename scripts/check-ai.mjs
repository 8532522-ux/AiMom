// Verifies the API key in .env.local and lists the image models your account can use.
// Usage: npm run check:ai
import { readFileSync, existsSync } from "node:fs";

for (const f of [".env.local", ".env"]) {
  if (!existsSync(f)) continue;
  for (const line of readFileSync(f, "utf8").split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
    if (m && !line.trim().startsWith("#") && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const ok = (s) => console.log("✅ " + s);
const bad = (s) => console.log("❌ " + s);
let any = false;

const openaiKey = process.env.OPENAI_API_KEY?.trim();
if (openaiKey) {
  any = true;
  const base = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  try {
    const r = await fetch(`${base}/models`, { headers: { Authorization: `Bearer ${openaiKey}` } });
    const j = await r.json();
    if (!r.ok) bad(`OpenAI: ${r.status} ${j.error?.message ?? ""}`);
    else {
      const ids = j.data.map((m) => m.id).filter((id) => /image/i.test(id)).sort();
      ok(`OpenAI: המפתח תקין. מודלי תמונה זמינים: ${ids.join(", ") || "(לא נמצאו – בדקי שהארגון מאומת)"}`);
      const cur = process.env.OPENAI_IMAGE_MODEL?.trim();
      console.log(`   מודל מוגדר: ${cur || "(ברירת מחדל של OpenAI)"}${cur && !ids.includes(cur) ? "  ⚠️ לא מופיע ברשימה" : ""}`);
    }
  } catch (e) { bad(`OpenAI: אין חיבור (${e.message})`); }
}

const geminiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY)?.trim();
if (geminiKey) {
  any = true;
  const base = (process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta").replace(/\/$/, "");
  try {
    const r = await fetch(`${base}/models?pageSize=1000`, { headers: { "x-goog-api-key": geminiKey } });
    const j = await r.json();
    if (!r.ok) bad(`Gemini: ${r.status} ${j.error?.message ?? ""}`);
    else {
      const ids = (j.models ?? []).map((m) => m.name.replace(/^models\//, "")).filter((id) => /image/i.test(id)).sort();
      ok(`Gemini: המפתח תקין. מודלי תמונה זמינים: ${ids.join(", ") || "(לא נמצאו)"}`);
      const cur = process.env.GEMINI_IMAGE_MODEL?.trim() || "gemini-3.1-flash-image";
      console.log(`   מודל מוגדר: ${cur}${!ids.includes(cur) ? "  ⚠️ לא מופיע ברשימה – העתיקי שם מהרשימה ל-GEMINI_IMAGE_MODEL" : ""}`);
    }
  } catch (e) { bad(`Gemini: אין חיבור (${e.message})`); }
}

if (!any) bad("לא נמצא OPENAI_API_KEY או GEMINI_API_KEY בקובץ .env.local");
