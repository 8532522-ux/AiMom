import type { ArtAspect } from "@/lib/sheet/types";

export interface ImageRequest {
  /** The child's photo as a data URL (image/jpeg or image/png). */
  photo: string;
  prompt: string;
  aspect: ArtAspect;
}

/** An image model that turns the child's photo + a prompt into a coloring-page illustration. */
export interface ImageProvider {
  id: "openai" | "gemini";
  /** Display name for the UI, e.g. "OpenAI". */
  label: string;
  model: string;
  /** Returns the generated image as a data URL. Throws ProviderError on failure. */
  generate(req: ImageRequest): Promise<string>;
}

/** Error with a Hebrew message that is safe to show to the mother. */
export class ProviderError extends Error {
  constructor(public userMessage: string, public status = 502, detail?: string) {
    super(detail ?? userMessage);
  }
}

export function parseDataUrl(dataUrl: string): { mime: string; base64: string } {
  const m = /^data:(image\/[a-z+.-]+);base64,(.+)$/i.exec(dataUrl);
  if (!m) throw new ProviderError("התמונה שהועלתה לא תקינה. נסי להעלות אותה שוב.", 400);
  return { mime: m[1], base64: m[2] };
}

/** Pull the human-readable message out of an OpenAI / Google error body. */
function apiMessage(body: string): string {
  try {
    const j = JSON.parse(body);
    const e = Array.isArray(j) ? j[0]?.error : j.error;
    const m = typeof e === "string" ? e : e?.message;
    if (m) return String(m).replace(/\s+/g, " ").trim().slice(0, 300);
  } catch {}
  return body.replace(/\s+/g, " ").trim().slice(0, 200);
}

const WHERE_KEY = "בהגדרות (ב-Vercel: Settings ← Environment Variables, ואז Redeploy; במחשב: הקובץ ‎.env.local והפעלה מחדש)";

/** Translate common HTTP failures from an image API into a clear Hebrew message. */
export function httpError(provider: string, status: number, body: string, hint = ""): ProviderError {
  const lower = body.toLowerCase();
  const detail = apiMessage(body);
  const tail = `${hint ? " " + hint : ""}\n(הודעת ${provider}: ${detail})`;
  let msg: string;
  if (lower.includes("leaked"))
    msg = `Google חסם את המפתח הזה כי זוהה כמפתח שדלף. צרי מפתח חדש ב-aistudio.google.com/apikey והחליפי אותו ${WHERE_KEY}.`;
  else if (lower.includes("api key not valid") || lower.includes("invalid_api_key") || lower.includes("incorrect api key") || status === 401)
    msg = `${provider} לא מזהה את המפתח. כנראה שהוא הועתק לא במלואו או עם תו מיותר. העתיקי אותו שוב (בלי רווחים ובלי מרכאות) ${WHERE_KEY}.`;
  else if (lower.includes("location is not supported") || lower.includes("region"))
    msg = `${provider} לא זמין באזור שממנו נשלחה הבקשה.`;
  else if (lower.includes("has not been used") || lower.includes("is disabled") || lower.includes("service_disabled"))
    msg = `ה-API של ${provider} לא מופעל בפרויקט של המפתח. הכי פשוט: צרי מפתח חדש ישירות ב-aistudio.google.com/apikey והחליפי אותו ${WHERE_KEY}.`;
  else if (status === 403 && (lower.includes("referer") || lower.includes("restrict") || lower.includes("blocked")))
    msg = `למפתח יש הגבלות שימוש שחוסמות את האתר. צרי מפתח חדש בלי הגבלות ב-aistudio.google.com/apikey.`;
  else if (status === 429 || lower.includes("quota") || lower.includes("billing") || lower.includes("insufficient") || lower.includes("exhausted"))
    msg = `${provider} דחה את הבקשה בגלל מכסה או חיוב. במודלי תמונה זה בדרך כלל אומר שצריך להפעיל חיוב (Billing) בפרויקט של המפתח – ב-Google: aistudio.google.com/apikey ← "Set up billing" ליד הפרויקט. אם החיוב כבר פעיל, נסי שוב בעוד דקה.`;
  else if (status === 403)
    msg = `${provider} דחה את המפתח (אין הרשאה).`;
  else if (status === 404 || (lower.includes("model") && lower.includes("not found")))
    msg = `המודל שהוגדר לא קיים או לא זמין בחשבון שלך ב-${provider}. אפשר לקבוע מודל אחר במשתנה GEMINI_IMAGE_MODEL / OPENAI_IMAGE_MODEL.`;
  else if (lower.includes("safety") || lower.includes("moderation") || lower.includes("prohibited"))
    msg = "המודל סירב לעבד את התמונה הזו (מסנני בטיחות). נסי תמונה אחרת – ברורה, עם הילד/ה לבד ופנים קדימה.";
  else if (status === 400)
    msg = `${provider} החזיר שגיאה בבקשה.`;
  else msg = `${provider} לא הצליח ליצור את הדף כרגע (שגיאה ${status}). נסי שוב בעוד רגע.`;
  return new ProviderError(msg + tail, status === 400 ? 400 : 502, `${provider} ${status}: ${body.slice(0, 500)}`);
}
