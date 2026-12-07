// OpenAI Images API – "edits" endpoint: sends the child's photo as the reference image.
// Docs: https://platform.openai.com/docs/api-reference/images/createEdit
import { ProviderError, httpError, parseDataUrl, type ImageProvider } from "./types";

const SIZES = { portrait: "1024x1536", square: "1024x1024", landscape: "1536x1024" } as const;

export function createOpenAIProvider(): ImageProvider | null {
  const key = process.env.OPENAI_API_KEY?.trim().replace(/^["']|["']$/g, "").trim();
  if (!key) return null;
  const base = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  // Empty = let OpenAI use its current default image model for edits.
  const model = process.env.OPENAI_IMAGE_MODEL?.trim() || "";
  const quality = process.env.OPENAI_IMAGE_QUALITY?.trim() || "high";
  const fidelity = process.env.OPENAI_INPUT_FIDELITY?.trim() || "";

  return {
    id: "openai",
    label: "OpenAI",
    model: model || "ברירת המחדל של OpenAI",
    async generate({ photo, prompt, aspect }) {
      const { mime, base64 } = parseDataUrl(photo);
      const ext = mime.includes("png") ? "png" : mime.includes("webp") ? "webp" : "jpg";
      const form = new FormData();
      if (model) form.append("model", model);
      form.append("prompt", prompt);
      form.append("size", SIZES[aspect]);
      form.append("n", "1");
      if (quality) form.append("quality", quality);
      if (fidelity) form.append("input_fidelity", fidelity);
      form.append("image", new Blob([Buffer.from(base64, "base64")], { type: mime }), `child.${ext}`);

      let res: Response;
      try {
        res = await fetch(`${base}/images/edits`, {
          method: "POST",
          headers: { Authorization: `Bearer ${key}` },
          body: form,
          signal: AbortSignal.timeout(240_000),
        });
      } catch (e) {
        throw new ProviderError("לא הצלחנו להתחבר ל-OpenAI. בדקי את החיבור לאינטרנט ונסי שוב.", 502, String(e));
      }
      const text = await res.text();
      if (!res.ok) throw httpError("OpenAI", res.status, text);

      const json = JSON.parse(text) as { data?: { b64_json?: string; url?: string }[] };
      const item = json.data?.[0];
      if (item?.b64_json) return `data:image/png;base64,${item.b64_json}`;
      if (item?.url) {
        const img = await fetch(item.url);
        const buf = Buffer.from(await img.arrayBuffer());
        return `data:${img.headers.get("content-type") || "image/png"};base64,${buf.toString("base64")}`;
      }
      throw new ProviderError("OpenAI לא החזיר תמונה. נסי שוב.", 502, text.slice(0, 500));
    },
  };
}
