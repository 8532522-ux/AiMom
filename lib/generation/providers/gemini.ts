// Google Gemini image model ("Nano Banana") via the REST generateContent endpoint.
// Docs: https://ai.google.dev/gemini-api/docs/image-generation
import { ProviderError, httpError, parseDataUrl, type ImageProvider } from "./types";

const ASPECTS = { portrait: "2:3", square: "1:1", landscape: "3:2" } as const;

interface Part { text?: string; inlineData?: { mimeType?: string; data?: string }; inline_data?: { mime_type?: string; data?: string } }

export function createGeminiProvider(): ImageProvider | null {
  const key = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY)?.trim().replace(/^["']|["']$/g, "").trim();
  if (!key) return null;
  const base = (process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta").replace(/\/$/, "");
  const model = process.env.GEMINI_IMAGE_MODEL?.trim() || "gemini-3.1-flash-image";

  async function call(body: unknown) {
    try {
      return await fetch(`${base}/models/${encodeURIComponent(model)}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key! },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(240_000),
      });
    } catch (e) {
      throw new ProviderError("לא הצלחנו להתחבר ל-Gemini. בדקי את החיבור לאינטרנט ונסי שוב.", 502, String(e));
    }
  }

  return {
    id: "gemini",
    label: "Google Gemini",
    model,
    async generate({ photo, prompt, aspect }) {
      const { mime, base64 } = parseDataUrl(photo);
      const contents = [{ role: "user", parts: [{ text: prompt }, { inlineData: { mimeType: mime, data: base64 } }] }];
      let res = await call({
        contents,
        generationConfig: { responseModalities: ["TEXT", "IMAGE"], imageConfig: { aspectRatio: ASPECTS[aspect] } },
      });
      let text = await res.text();
      // Older image models reject imageConfig – retry once without it.
      if (res.status === 400 && /imageConfig|aspect/i.test(text)) {
        res = await call({ contents, generationConfig: { responseModalities: ["TEXT", "IMAGE"] } });
        text = await res.text();
      }
      if (!res.ok) {
        // Only when Google says the key itself is invalid, add a safe hint about its length (never its value).
        const invalidKey = /api key not valid|api_key_invalid/i.test(text);
        const hint = invalidKey ? `(המפתח שהוגדר באורך ${key!.length} תווים – מפתח תקין ארוך בדרך כלל מ-35 תווים.)` : "";
        throw httpError("Gemini", res.status, text, hint);
      }

      const json = JSON.parse(text) as {
        candidates?: { content?: { parts?: Part[] }; finishReason?: string }[];
        promptFeedback?: { blockReason?: string };
      };
      if (json.promptFeedback?.blockReason) throw httpError("Gemini", 400, `blocked: ${json.promptFeedback.blockReason}`);
      const parts = json.candidates?.[0]?.content?.parts ?? [];
      for (const p of parts) {
        const d = p.inlineData ?? (p.inline_data && { mimeType: p.inline_data.mime_type, data: p.inline_data.data });
        if (d?.data) return `data:${d.mimeType || "image/png"};base64,${d.data}`;
      }
      const reason = json.candidates?.[0]?.finishReason;
      if (reason && /SAFETY|PROHIBITED|IMAGE_SAFETY|BLOCK/i.test(reason)) throw httpError("Gemini", 400, `safety: ${reason}`);
      throw new ProviderError("Gemini לא החזיר תמונה הפעם. נסי שוב, או תמונה אחרת.", 502, text.slice(0, 500));
    },
  };
}
