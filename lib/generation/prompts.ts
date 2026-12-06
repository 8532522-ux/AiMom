// Prompts for the image model. Written in English (image models follow English best);
// the user-facing copy stays Hebrew.
import type { AgeBand, Gender, MomentId, SceneId } from "@/lib/sheet/types";

const AGE_STYLE: Record<AgeBand, string> = {
  toddler:
    "The child coloring this is 2-3 years old: use VERY thick, bold, uniform black outlines, only a few large simple shapes, " +
    "big open areas to color, almost no small details, and a minimal, uncluttered background.",
  preschool:
    "The child coloring this is 4-5 years old: use bold, clean black outlines, a medium level of detail, " +
    "large areas to color, and a simple background with a few friendly objects.",
  school:
    "The child coloring this is 6 or older: use clean, finer black outlines with richer detail, " +
    "a fuller background with more objects and small areas to color, while keeping every shape clearly closed.",
};

const LIKENESS =
  "LIKENESS IS THE TOP PRIORITY. The main character must be unmistakably the specific child in the attached reference photo, " +
  "not a generic cartoon kid. Preserve their face shape, eyes, eyebrows, nose, mouth and facial expression, " +
  "their exact hairstyle (length, parting, curls or straight hair, bangs, ponytails, clips), glasses or accessories if any, " +
  "and the clothes they are wearing in the photo (same garment types, collar, sleeves, buttons, and any print or pattern simplified into outlines).";

const COLORING_RULES =
  "Output a printable coloring page: pure black line art on a pure white background. " +
  "No color, no gray tones, no shading, no gradients, no hatching or crosshatching, no filled black areas except small details like pupils. " +
  "All shapes must be closed so they can be colored in. " +
  "Do NOT write any text, letters, numbers, captions, signatures or watermarks. Do NOT draw a border or frame around the page.";

const SCENES: Record<Exclude<SceneId, "custom">, string> = {
  space:
    "Show the child as an astronaut in a spacesuit with the helmet visor open (or helmet held under the arm) so the face and hair are fully visible, floating in space near a rocket, planets, a moon and stars.",
  forest:
    "Show the child as an explorer in a magical forest with big trees, mushrooms, flowers and butterflies, holding a magnifying glass. Keep their own clothes, optionally with a small backpack.",
  firefighter:
    "Show the child as a brave firefighter wearing a firefighter jacket and helmet (face and hair clearly visible under the helmet), standing next to a fire truck, holding a hose.",
  soccer:
    "Show the child as a soccer player kicking a ball on a soccer field, with a goal and net behind them. Keep their hairstyle and face; the jersey can echo their own shirt.",
};

const MOMENTS: Record<MomentId, string> = {
  dentist:
    "Show the child calmly sitting in a friendly dentist's chair, smiling, with a kind dentist holding a small mirror, a big friendly tooth character and a toothbrush nearby. The mood is warm, safe and reassuring.",
  kindergarten:
    "Show the child on their first day of kindergarten or school, wearing a backpack, waving happily at the entrance of a friendly school building, with a few toys or a ball nearby. Warm and encouraging mood.",
  trip:
    "Show the child going on a family road trip: standing next to a car loaded with suitcases on a road, with trees, hills, clouds and a sun. Excited, happy mood.",
  sibling:
    "Show the child as a proud big sibling gently hugging or looking at a new baby in a stroller or crib, with hearts and a balloon. Tender, loving mood.",
};

function who(gender?: Gender) {
  return gender === "boy" ? "the boy" : gender === "girl" ? "the girl" : "the child";
}

export function photoScene(gender?: Gender) {
  return (
    `Redraw ${who(gender)} exactly as they appear in the photo: same pose, same framing, same clothes and expression. ` +
    "Simplify the background into a few clean shapes related to what is visible behind them, or leave it mostly white if it is busy."
  );
}

export function heroScene(scene: SceneId, customTheme?: string, gender?: Gender) {
  if (scene === "custom") {
    const theme = (customTheme || "a big adventure").replace(/["<>]/g, "");
    return `Show ${who(gender)} as the hero of this theme (the theme may be written in Hebrew): "${theme}". Build a fun scene around it, with the child clearly in the center.`;
  }
  return SCENES[scene].replace(/the child/g, who(gender));
}

export function playScene(scene: SceneId, gender?: Gender) {
  const base = scene === "custom" ? "a cheerful playful scene" : SCENES[scene].replace(/the child/g, who(gender));
  return `${base} This illustration sits above activity puzzles on the same page, so keep the composition wide and calm.`;
}

export function momentScene(moment: MomentId, gender?: Gender) {
  return MOMENTS[moment].replace(/the child/g, who(gender));
}

export function buildPrompt(opts: { scene: string; band: AgeBand; age: number; aspect: string }) {
  return [
    "Create a black-and-white children's coloring page illustration based on the child in the attached photo.",
    LIKENESS,
    `SCENE: ${opts.scene}`,
    `STYLE: ${AGE_STYLE[opts.band]} The child should appear as a charming, slightly simplified illustrated version of themselves, still clearly recognizable to their mother.`,
    COLORING_RULES,
    `Composition: ${opts.aspect} format, the child large and centered, the whole figure inside the canvas.`,
  ].join("\n\n");
}
