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

/** Translate common HTTP failures from an image API into a clear Hebrew message. */
export function httpError(provider: string, status: number, body: string): ProviderError {
  const lower = body.toLowerCase();
  let msg: string;
  if (status === 401 || status === 403 || lower.includes("api key not valid") || lower.includes("invalid_api_key"))
    msg = `מפתח ה-API של ${provider} לא תקין או חסרות לו הרשאות. בדקי את המפתח בקובץ ‎.env.local והפעילי מחדש את השרת.`;
  else if (status === 429 || lower.includes("quota") || lower.includes("billing") || lower.includes("insufficient"))
    msg = `${provider} דחה את הבקשה בגלל מכסה או קרדיט. ודאי שיש אמצעי תשלום/קרדיט פעיל בחשבון, או נסי שוב בעוד דקה.`;
  else if (status === 404 || (lower.includes("model") && lower.includes("not found")))
    msg = `המודל שהוגדר לא קיים או לא זמין בחשבון שלך ב-${provider}. בדקי את שם המודל בקובץ ‎.env.local (הריצי npm run check:ai כדי לראות את המודלים הזמינים).`;
  else if (lower.includes("safety") || lower.includes("moderation") || lower.includes("blocked"))
    msg = "המודל סירב לעבד את התמונה הזו (מסנני בטיחות). נסי תמונה אחרת – ברורה, עם הילד/ה לבד ופנים קדימה.";
  else if (status === 400)
    msg = `${provider} החזיר שגיאה בבקשה. ייתכן שהמודל שהוגדר לא תומך בעריכת תמונה. פרטים: ${body.slice(0, 200)}`;
  else msg = `${provider} לא הצליח ליצור את הדף כרגע (שגיאה ${status}). נסי שוב בעוד רגע.`;
  return new ProviderError(msg, status === 400 ? 400 : 502, `${provider} ${status}: ${body.slice(0, 500)}`);
}
