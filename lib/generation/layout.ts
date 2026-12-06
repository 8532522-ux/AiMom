// Builds the page structure for a request: titles, age-based activities, mom tips, and for
// each illustration slot a description of what the image model must draw from the photo.
// There are no built-in illustrations: every picture comes from the image model.
import {
  ageBand, strokeFor, type AgeBand, type Gender, type GenerateRequest, type SceneId, type SheetPage, type SheetSpec,
} from "@/lib/sheet/types";
import {
  MODE_TIPS, MOMENT_ICONS, SCENE_ICONS, SCENE_TRACE_WORD, activitiesFor, feelings, g, momentCopy, sceneTitle,
} from "./content";
import { heroScene, momentScene, photoScene, playScene } from "./prompts";

function heroActivities(band: AgeBand, scene: SceneId, seed: number, name?: string, gender?: Gender) {
  const all = activitiesFor(band, SCENE_ICONS[scene], seed, 5, { name, gender, traceWord: SCENE_TRACE_WORD[scene] });
  const want: Record<AgeBand, string[]> = { toddler: ["bigSmall"], preschool: ["count", "pattern"], school: ["pattern", "count"] };
  return all.filter((a) => want[band].includes(a.type));
}

export function buildLayout(req: GenerateRequest): Omit<SheetSpec, "provider" | "model"> {
  const age = Math.max(2, Math.min(12, Math.round(req.age)));
  const band = ageBand(age);
  const seed = req.seed ?? Math.floor(Math.random() * 1e9);
  const name = req.childName?.trim() || undefined;
  const gender = req.gender;
  const pages: SheetPage[] = [];

  switch (req.mode) {
    case "photo": {
      const withName = band === "school" && !!name;
      pages.push({
        title: name ? `הדף של ${name}` : "דף צביעה אישי",
        subtitle: "צבעו את התמונה בצבעים שהכי אהובים עליכם",
        artPrompt: { scene: photoScene(gender), aspect: "portrait" },
        artShare: withName ? 0.8 : 0.92,
        activities: withName ? [{ type: "trace", title: "כתבו את השם שלי", text: name!, repeat: 2 }] : [],
        momTip: MODE_TIPS.photo[band],
      });
      break;
    }
    case "hero": {
      const scene = req.scene ?? "space";
      const { title, subtitle } = sceneTitle(scene, gender, name, req.customTheme);
      pages.push({
        title,
        subtitle,
        artPrompt: { scene: heroScene(scene, req.customTheme, gender), aspect: "square" },
        artShare: 0.74,
        activities: heroActivities(band, scene, seed, name, gender),
        momTip: MODE_TIPS.hero[band],
      });
      break;
    }
    case "play": {
      const scene = req.scene ?? "space";
      pages.push({
        title: name ? `דף פעילות ל${name}` : "דף פעילות ורגעי שקט",
        subtitle: band === "toddler" ? "צובעים, מחפשים ומצביעים – לאט ובכיף" : band === "preschool" ? "צובעים, סופרים ומוצאים את הדרך" : "צובעים, כותבים ופותרים",
        artPrompt: { scene: playScene(scene, gender), aspect: "landscape" },
        artShare: band === "toddler" ? 0.45 : 0.38,
        activities: activitiesFor(band, SCENE_ICONS[scene], seed, 4, { name, gender, traceWord: SCENE_TRACE_WORD[scene] }),
        momTip: MODE_TIPS.play[band],
      });
      break;
    }
    case "moment": {
      const moment = req.moment ?? "dentist";
      const copy = momentCopy(moment, band, gender, name);
      const steps = band === "toddler" ? copy.steps.slice(0, 3) : copy.steps;
      pages.push({
        title: copy.title,
        subtitle: copy.subtitle,
        artPrompt: { scene: momentScene(moment, gender), aspect: "landscape" },
        artShare: 0.6,
        activities: [{ type: "steps", title: band === "school" ? "מה יקרה? צבעו וספרו בקול לפי הסדר" : "מה יקרה? צבעו יחד", steps, numbered: band !== "toddler" }],
      });
      const extra = activitiesFor(band, MOMENT_ICONS[moment], seed, band === "toddler" ? 1 : 2, { name, gender, traceWord: copy.traceWord });
      pages.push({
        title: copy.prepTitle,
        subtitle: g(gender, "איך אני מרגיש?", "איך אני מרגישה?", "איך אני מרגיש/ה?"),
        artShare: 0,
        activities: [
          { type: "feelings", title: "סמנו את הפרצוף שמתאים לי היום", labels: feelings(gender) },
          ...extra,
          { type: "draw", title: copy.drawPrompt },
        ],
        momTip: copy.tip,
      });
      break;
    }
  }

  return { id: `s_${seed.toString(36)}`, mode: req.mode, age, band, childName: name, stroke: strokeFor(band), pages };
}
