// Server-side entry point. Picks the image provider from environment variables:
//   AIMOM_PROVIDER=openai | gemini   (optional – otherwise the first key found is used)
//   OPENAI_API_KEY / GEMINI_API_KEY
import { createGeminiProvider } from "./providers/gemini";
import { createOpenAIProvider } from "./providers/openai";
import type { ImageProvider } from "./providers/types";

export function getProvider(): ImageProvider | null {
  const want = (process.env.AIMOM_PROVIDER || "").trim().toLowerCase();
  if (want === "openai") return createOpenAIProvider();
  if (want === "gemini" || want === "google") return createGeminiProvider();
  return createOpenAIProvider() ?? createGeminiProvider();
}
