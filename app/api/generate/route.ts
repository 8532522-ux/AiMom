import { NextResponse } from "next/server";
import { getProvider } from "@/lib/generation";
import { buildLayout } from "@/lib/generation/layout";
import { buildPrompt } from "@/lib/generation/prompts";
import { ProviderError } from "@/lib/generation/providers/types";
import type { GenerateRequest, SheetSpec } from "@/lib/sheet/types";

export const runtime = "nodejs";
// Image models typically take 15–90 seconds.
export const maxDuration = 300;

const MODES = ["photo", "hero", "play", "moment"];
const MAX_PHOTO_CHARS = 12_000_000; // ~9MB image

/** Tells the client whether an image provider is configured. Never exposes keys. */
export async function GET() {
  const p = getProvider();
  return NextResponse.json(p ? { configured: true, provider: p.id, label: p.label, model: p.model } : { configured: false });
}

export async function POST(request: Request) {
  const provider = getProvider();
  if (!provider) {
    return NextResponse.json(
      { error: "לא הוגדר מפתח API למודל תמונות. הוסיפי OPENAI_API_KEY או GEMINI_API_KEY לקובץ ‎.env.local והפעילי מחדש את השרת." },
      { status: 503 },
    );
  }

  let body: Partial<GenerateRequest>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "בקשה לא תקינה" }, { status: 400 });
  }

  if (!body.mode || !MODES.includes(body.mode)) return NextResponse.json({ error: "סוג דף לא מוכר" }, { status: 400 });
  const age = Number(body.age);
  if (!Number.isFinite(age) || age < 2 || age > 12) return NextResponse.json({ error: "גיל לא תקין" }, { status: 400 });
  if (typeof body.photo !== "string" || !body.photo.startsWith("data:image/"))
    return NextResponse.json({ error: "צריך להעלות תמונה של הילד כדי ליצור דף" }, { status: 400 });
  if (body.photo.length > MAX_PHOTO_CHARS) return NextResponse.json({ error: "התמונה גדולה מדי. נסי תמונה קטנה יותר." }, { status: 413 });

  const req: GenerateRequest = {
    mode: body.mode,
    age,
    childName: typeof body.childName === "string" ? body.childName.slice(0, 20) : undefined,
    gender: body.gender === "boy" || body.gender === "girl" ? body.gender : "neutral",
    scene: body.scene,
    customTheme: typeof body.customTheme === "string" ? body.customTheme.slice(0, 60) : undefined,
    moment: body.moment,
    photo: body.photo,
    seed: typeof body.seed === "number" ? body.seed : undefined,
  };

  const layout = buildLayout(req);
  try {
    // Every illustration slot is generated from the child's photo (in parallel).
    const pages = await Promise.all(
      layout.pages.map(async (page) => {
        const { artPrompt, ...rest } = page;
        if (!artPrompt) return rest;
        const prompt = buildPrompt({ scene: artPrompt.scene, band: layout.band, age: layout.age, aspect: artPrompt.aspect });
        const src = await provider.generate({ photo: req.photo, prompt, aspect: artPrompt.aspect });
        return { ...rest, art: { kind: "image" as const, src, alt: page.title } };
      }),
    );
    const spec: SheetSpec = { ...layout, pages, provider: provider.id, model: provider.model };
    return NextResponse.json(spec);
  } catch (e) {
    if (e instanceof ProviderError) {
      console.error("[aimom] image generation failed:", e.message);
      return NextResponse.json({ error: e.userMessage }, { status: e.status });
    }
    console.error("[aimom] unexpected error", e);
    return NextResponse.json({ error: "משהו השתבש ביצירת הדף. נסי שוב." }, { status: 500 });
  }
}
