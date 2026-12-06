// Hebrew copy + age-based activity recipes used by the generators.
import type { Activity, AgeBand, Gender, IconId, MomentId, SceneId } from "@/lib/sheet/types";
import { pick, rng, shuffle } from "@/lib/sheet/random";

export const g = (gender: Gender | undefined, boy: string, girl: string, neutral?: string) =>
  gender === "boy" ? boy : gender === "girl" ? girl : neutral ?? `${boy}/${girl}`;

export const ICON_PLURAL: Partial<Record<IconId, string>> = {
  star: "כוכבים", heart: "לבבות", sun: "שמשות", apple: "תפוחים", ball: "כדורים", fish: "דגים",
  house: "בתים", tree: "עצים", flower: "פרחים", car: "מכוניות", balloon: "בלונים", moon: "ירחים",
  cloud: "עננים", tooth: "שיניים", toothbrush: "מברשות שיניים", bag: "תיקים", suitcase: "מזוודות",
  bottle: "בקבוקים", rocket: "חלליות", leaf: "עלים", mushroom: "פטריות", flame: "להבות",
};

const WORDS: { word: string; icon: IconId }[] = [
  { word: "שמש", icon: "sun" }, { word: "דג", icon: "fish" }, { word: "בית", icon: "house" },
  { word: "עץ", icon: "tree" }, { word: "כדור", icon: "ball" }, { word: "פרח", icon: "flower" },
  { word: "לב", icon: "heart" }, { word: "כוכב", icon: "star" }, { word: "ירח", icon: "moon" },
  { word: "ענן", icon: "cloud" }, { word: "תפוח", icon: "apple" }, { word: "בלון", icon: "balloon" },
  { word: "שן", icon: "tooth" }, { word: "תיק", icon: "bag" }, { word: "עלה", icon: "leaf" },
];

export const SCENE_ICONS: Record<SceneId, IconId[]> = {
  space: ["star", "moon", "rocket", "sun"],
  forest: ["tree", "leaf", "mushroom", "flower"],
  firefighter: ["flame", "house", "car", "star"],
  soccer: ["ball", "star", "sun", "heart"],
  custom: ["star", "heart", "balloon", "cloud"],
};

export const MOMENT_ICONS: Record<MomentId, IconId[]> = {
  dentist: ["tooth", "toothbrush", "star", "apple"],
  kindergarten: ["bag", "apple", "house", "ball"],
  trip: ["car", "suitcase", "sun", "tree"],
  sibling: ["baby", "bottle", "heart", "balloon"],
};

export const SCENE_TRACE_WORD: Record<SceneId, string> = {
  space: "חלל", forest: "יער", firefighter: "כבאי", soccer: "גול", custom: "גיבור",
};

export function sceneTitle(scene: SceneId, gender: Gender | undefined, name?: string, custom?: string) {
  const who = name?.trim();
  switch (scene) {
    case "space":
      return { title: `${who ?? g(gender, "האסטרונאוט שלנו", "האסטרונאוטית שלנו", "האסטרונאוט/ית שלנו")}${who ? " " + g(gender, "האסטרונאוט", "האסטרונאוטית", "האסטרונאוט/ית") : ""} בחלל`, subtitle: "טסים בין הכוכבים – צבעו את החללית, הירח והכוכבים" };
    case "forest":
      return { title: `${who ? who + " " : ""}${g(gender, "החוקר", "החוקרת", "החוקר/ת")} ביער הקסום`, subtitle: "עצים, פטריות ופרפרים מחכים לצבעים שלכם" };
    case "firefighter":
      return { title: `${who ? who + " " : ""}${g(gender, "הכבאי האמיץ", "הכבאית האמיצה", "הכבאי/ת האמיצ/ה")}`, subtitle: "יוצאים למשימה – צבעו את הכבאית ואת הקסדה" };
    case "soccer":
      return { title: `${who ? who + " " : ""}${g(gender, "כוכב הכדורגל", "כוכבת הכדורגל", "כוכב/ת הכדורגל")}`, subtitle: "בעיטה, גול ושמחה גדולה – צבעו את המגרש" };
    case "custom": {
      const theme = custom?.trim() || "הרפתקה גדולה";
      return { title: theme, subtitle: who ? `בכיכוב ${who}` : `בכיכוב ${g(gender, "הגיבור", "הגיבורה", "הגיבור/ה")} שלנו` };
    }
  }
}

export interface MomentCopy {
  title: string;
  subtitle: string;
  steps: { icon: IconId; text: string }[];
  tip: string;
  prepTitle: string;
  drawPrompt: string;
  traceWord: string;
}

export function momentCopy(moment: MomentId, band: AgeBand, gender: Gender | undefined, name?: string): MomentCopy {
  const who = name?.trim();
  switch (moment) {
    case "dentist":
      return {
        title: "ביקור אצל רופא השיניים",
        subtitle: who ? `${who} ${g(gender, "מתכונן", "מתכוננת", "מתכונן/ת")} לביקור` : "מתכוננים לביקור – בלי הפתעות",
        steps: [
          { icon: "house", text: "מגיעים למרפאה" },
          { icon: "chair", text: "יושבים בכיסא הגדול" },
          { icon: "tooth", text: "פותחים פה גדול" },
          { icon: "star", text: "מקבלים מדבקה" },
        ],
        tip: "שחקו בבית ב'רופא שיניים' עם בובה: ספרו את השיניים שלה עם כפית, ואז תנו לילד/ה לספור את שלכן. כשהכיסא והפנס כבר מוכרים מהמשחק – הביקור עצמו מרגיש פחות זר.",
        prepTitle: "מתכוננים לרופא השיניים",
        drawPrompt: "ציירו את החיוך הכי גדול שלכם",
        traceWord: "שן",
      };
    case "kindergarten": {
      const place = band === "school" ? "בית הספר" : "הגן";
      return {
        title: `היום הראשון ב${place === "הגן" ? "גן" : "בית הספר"}`,
        subtitle: who ? `${who} ${g(gender, "מתחיל", "מתחילה", "מתחיל/ה")} פרק חדש` : "פרק חדש ומרגש מתחיל",
        steps: [
          { icon: "bag", text: "אורזים תיק" },
          { icon: "hug", text: "נפרדים בחיבוק" },
          { icon: "ball", text: "משחקים עם חברים" },
          { icon: "heart", text: "אמא חוזרת לאסוף" },
        ],
        tip: `המציאו יחד 'טקס פרידה' קצר וקבוע – חיבוק, נשיקה על כף היד ומשפט אחד שחוזר כל בוקר. ספרי מראש מה יקרה ב${place} ומתי בדיוק תחזרי: "אחרי ארוחת הצהריים אני כאן".`,
        prepTitle: `מתכוננים ל${place}`,
        drawPrompt: `ציירו מה הכי מחכה לכם ב${place}`,
        traceWord: band === "school" ? "כיתה" : "גן",
      };
    }
    case "trip":
      return {
        title: "יוצאים לטיול ארוך",
        subtitle: who ? `${who} ${g(gender, "יוצא", "יוצאת", "יוצא/ת")} להרפתקה` : "אורזים, נוסעים ונהנים מהדרך",
        steps: [
          { icon: "suitcase", text: "אורזים מזוודה" },
          { icon: "car", text: "נוסעים בדרך" },
          { icon: "sun", text: "עוצרים לנוח" },
          { icon: "house", text: "מגיעים!" },
        ],
        tip: "תנו לילד/ה לארוז 'תיק דרך' משלו/ה עם שלושה דברים שהוא/היא בוחר/ת. אפשר לקחת את הדף הזה לנסיעה – ולחלק את הדרך ל'תחנות' קטנות: עוד שיר, עוד דף, ועוד מעט מגיעים.",
        prepTitle: "מתכוננים לטיול",
        drawPrompt: "ציירו מה תיקחו איתכם לטיול",
        traceWord: "טיול",
      };
    case "sibling":
      return {
        title: g(gender, "אני אח גדול", "אני אחות גדולה", "אני אח/ות גדול/ה"),
        subtitle: who ? `${who} ${g(gender, "מחכה", "מחכה", "מחכה")} לתינוק החדש` : "תינוק חדש מגיע הביתה",
        steps: [
          { icon: "baby", text: "התינוק נולד" },
          { icon: "heart", text: "באים להכיר" },
          { icon: "bottle", text: "עוזרים לאמא" },
          { icon: "balloon", text: "אוהבים ביחד" },
        ],
        tip: "תנו לילד/ה תפקיד קטן ואמיתי – לבחור בגד לתינוק או להביא חיתול. וגם: רבע שעה ביום רק שלכם, בלי התינוק. זה עושה את כל ההבדל.",
        prepTitle: "מתכוננים לתינוק החדש",
        drawPrompt: "ציירו את המשפחה שלכם",
        traceWord: "אח",
      };
  }
}

export function feelings(gender: Gender | undefined) {
  return [
    g(gender, "שמח", "שמחה", "שמח/ה"),
    g(gender, "מתרגש", "מתרגשת", "מתרגש/ת"),
    g(gender, "קצת חושש", "קצת חוששת", "קצת חושש/ת"),
    g(gender, "סקרן", "סקרנית", "סקרן/ית"),
  ];
}

export const MODE_TIPS: Record<"photo" | "hero" | "play", Record<AgeBand, string>> = {
  photo: {
    toddler: "בגיל הזה הכיף הוא בתנועה, לא בתוצאה. תני צבעים עבים או טושים שמנים, ושאלי: \"איפה האף שלך? בואי/בוא נצבע אותו\".",
    preschool: "שאלי מה הילד/ה רואה בתמונה ואיזה צבע מתאים לכל חלק. אפשר לתלות את הדף המוכן על המקרר – הם יתגאו בזה.",
    school: "הציעי לצבוע עם הצללות או דוגמאות (נקודות, פסים), ולהוסיף רקע שהוא/היא ממציא/ה. בסוף – לכתוב תאריך ושם.",
  },
  hero: {
    toddler: "ספרי סיפור קצר בזמן הצביעה: \"עכשיו את/ה טס/ה לירח!\". סיפור + צבע = רגע שקט ומחובר.",
    preschool: "בקשי מהילד/ה לספר מה הגיבור עושה בתמונה, ומה יקרה אחר כך. אפשר לכתוב את הסיפור בגב הדף.",
    school: "אחרי הצביעה, הזמיני לכתוב משפט אחד או שניים על ההרפתקה. זה תרגול כתיבה שלא מרגיש כמו שיעורי בית.",
  },
  play: {
    toddler: "פעילות אחת בכל פעם, וזה לגמרי מספיק. מחיאת כפיים על כל הצלחה קטנה שווה יותר מסיום הדף.",
    preschool: "אפשר לעשות את הדף בשני חלקים – חצי לפני ארוחת הערב וחצי אחריה. שאלי \"איך ידעת?\" אחרי כל תשובה.",
    school: "תני לילד/ה לבדוק את עצמו/ה בסוף ולסמן ✓ ליד כל משימה. תחושת השליטה היא חלק מהכיף.",
  },
};

// ---------- Activity recipes ----------

function wordsFor(context: IconId[]) {
  const preferred = WORDS.filter((w) => context.includes(w.icon));
  const rest = WORDS.filter((w) => !context.includes(w.icon));
  return [...preferred, ...rest];
}

export function activitiesFor(
  band: AgeBand,
  context: IconId[],
  seed: number,
  count: number,
  opts: { name?: string; traceWord?: string; gender?: Gender } = {}
): Activity[] {
  const rand = rng(seed);
  const pool: Activity[] = [];
  const ctx: IconId[] = context.length ? context : ["star", "heart", "sun", "apple"];

  if (band === "toddler") {
    const target = ctx[0];
    pool.push({ type: "sameAs", title: "מצאו את אותו הציור וסמנו", target, options: shuffle([target, ctx[1], ctx[2]], rand) });
    pool.push({ type: "bigSmall", title: "צבעו את הגדול", icon: ctx[1] });
    const shapes: IconId[] = ["circle", "square", "triangle"];
    pool.push({ type: "match", title: "מתחו קו בין הצורות הדומות", pairs: shapes, order: shuffle([0, 1, 2], rand) });
    const n = 1 + Math.floor(rand() * 3);
    pool.push({ type: "count", title: `כמה ${ICON_PLURAL[ctx[0]] ?? "ציורים"}? הראו באצבעות`, groups: [{ icon: ctx[0], n }], seed: seed + 3 });
    return pool.slice(0, count);
  }

  if (band === "preschool") {
    const pairs = shuffle(ctx, rand).slice(0, 4) as IconId[];
    pool.push({ type: "match", title: "מתחו קו בין הזוגות", pairs, order: shuffle([0, 1, 2, 3], rand) });
    pool.push({ type: "maze", title: "עזרו למצוא את הדרך", size: 6, seed: seed + 7, start: "star", end: ctx[0] === "star" ? "house" : ctx[0] });
    const a = 3 + Math.floor(rand() * 4);
    const b = 2 + Math.floor(rand() * 4);
    pool.push({ type: "count", title: "ספרו וכתבו את המספר", groups: [{ icon: ctx[0], n: a }, { icon: ctx[1], n: b }], seed: seed + 11 });
    pool.push({ type: "differences", title: "מצאו 3 הבדלים", count: 3 });
    pool.push({ type: "pattern", title: "מה בא אחר כך? ציירו", sequence: [ctx[0], ctx[1], ctx[0], ctx[1], ctx[0]] });
    return pool.slice(0, count);
  }

  // school (6+)
  const name = opts.name?.trim();
  const traceText = name && name.length <= 8 ? name : opts.traceWord ?? "שלום";
  pool.push({ type: "trace", title: name && traceText === name ? "כתבו את השם שלי" : "עקבו אחרי האותיות", text: traceText, repeat: 2 });
  const words = wordsFor(ctx).slice(0, 3).map((w) => ({ ...w, missing: Math.floor(rand() * w.word.length) }));
  pool.push({ type: "missingLetter", title: "השלימו את האות החסרה", items: words });
  pool.push({ type: "maze", title: "מצאו את הדרך ליציאה", size: 9, seed: seed + 5, start: "star", end: ctx[0] === "star" ? "house" : ctx[0] });
  pool.push({ type: "pattern", title: "המשיכו את הסדרה", sequence: [ctx[0], ctx[1], ctx[1], ctx[0], ctx[1], ctx[1]] });
  const a = 4 + Math.floor(rand() * 6);
  const b = 3 + Math.floor(rand() * 5);
  pool.push({ type: "count", title: "ספרו, כתבו וחברו", groups: [{ icon: ctx[0], n: a }, { icon: ctx[2] ?? ctx[1], n: b }], seed: seed + 13 });
  return pool.slice(0, count);
}

export { pick };
