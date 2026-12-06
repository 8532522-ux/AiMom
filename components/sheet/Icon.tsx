// Line-art icon library. Each icon is drawn in a 100×100 box, black outline, white fill,
// so every shape is a clean coloring area.
import type { IconId } from "@/lib/sheet/types";

function starPoints(cx: number, cy: number, R: number, r: number, n = 5) {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI / n) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? R : r;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}

export function IconShape({ id }: { id: IconId }) {
  switch (id) {
    case "star":
      return <polygon points={starPoints(50, 54, 40, 17)} />;
    case "heart":
      return <path d="M50 86 C22 66 8 48 18 30 C27 15 44 18 50 32 C56 18 73 15 82 30 C92 48 78 66 50 86 Z" />;
    case "sun":
      return (
        <>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (Math.PI / 4) * i;
            return <line key={i} x1={50 + 29 * Math.cos(a)} y1={50 + 29 * Math.sin(a)} x2={50 + 43 * Math.cos(a)} y2={50 + 43 * Math.sin(a)} />;
          })}
          <circle cx="50" cy="50" r="21" />
        </>
      );
    case "apple":
      return (
        <>
          <path d="M50 32 C36 20 14 28 17 54 C19 74 34 90 50 84 C66 90 81 74 83 54 C86 28 64 20 50 32 Z" />
          <path d="M50 32 C50 24 52 18 56 12" fill="none" />
          <path d="M54 22 C62 12 74 14 76 18 C70 26 60 26 54 22 Z" />
        </>
      );
    case "ball":
      return (
        <>
          <circle cx="50" cy="50" r="36" />
          <polygon points="50,36 63,45 58,60 42,60 37,45" />
          <path d="M50 36 V15 M63 45 L82 38 M58 60 L70 76 M42 60 L30 76 M37 45 L18 38" fill="none" />
        </>
      );
    case "fish":
      return (
        <>
          <path d="M16 50 C30 26 60 24 74 50 C60 76 30 74 16 50 Z" />
          <path d="M72 50 L90 34 L88 66 Z" />
          <circle cx="32" cy="46" r="4" />
          <path d="M48 38 C54 44 54 56 48 62" fill="none" />
        </>
      );
    case "house":
      return (
        <>
          <rect x="24" y="46" width="52" height="40" />
          <polygon points="16,50 50,18 84,50" />
          <rect x="43" y="62" width="14" height="24" />
          <rect x="29" y="54" width="10" height="10" />
          <rect x="61" y="54" width="10" height="10" />
        </>
      );
    case "tree":
      return (
        <>
          <rect x="43" y="58" width="14" height="30" />
          <path d="M50 12 C66 12 74 24 72 34 C84 38 84 58 70 62 C62 70 38 70 30 62 C16 58 16 38 28 34 C26 24 34 12 50 12 Z" />
        </>
      );
    case "flower":
      return (
        <>
          <path d="M50 62 V92" fill="none" />
          <path d="M50 80 C40 70 30 72 28 76 C34 84 44 84 50 80 Z" />
          {Array.from({ length: 6 }, (_, i) => {
            const a = (Math.PI / 3) * i;
            return <circle key={i} cx={50 + 15 * Math.cos(a)} cy={38 + 15 * Math.sin(a)} r="11" />;
          })}
          <circle cx="50" cy="38" r="9" />
        </>
      );
    case "car":
      return (
        <>
          <path d="M10 66 V52 C10 48 13 46 17 46 L28 46 L38 32 H64 L76 46 H84 C88 46 90 49 90 53 V66 Z" />
          <path d="M33 46 L41 36 H50 V46 Z M55 46 V36 H62 L70 46 Z" />
          <circle cx="29" cy="68" r="10" />
          <circle cx="71" cy="68" r="10" />
        </>
      );
    case "balloon":
      return (
        <>
          <path d="M50 70 C50 80 42 84 46 94" fill="none" />
          <ellipse cx="50" cy="40" rx="24" ry="29" />
          <polygon points="46,69 54,69 50,74" />
        </>
      );
    case "moon":
      return <path d="M58 12 A38 38 0 1 0 88 66 A30 30 0 1 1 58 12 Z" />;
    case "cloud":
      return <path d="M24 72 C10 72 8 54 22 52 C20 38 38 32 46 42 C52 28 74 30 74 46 C88 46 92 72 76 72 Z" />;
    case "tooth":
      return (
        <>
          <path d="M28 26 C28 14 44 12 50 20 C56 12 72 14 72 26 C74 42 70 52 67 66 C65 82 58 88 56 74 C54 62 46 62 44 74 C42 88 35 82 33 66 C30 52 26 42 28 26 Z" />
          <circle cx="41" cy="38" r="3" />
          <circle cx="59" cy="38" r="3" />
          <path d="M42 48 Q50 55 58 48" fill="none" />
        </>
      );
    case "toothbrush":
      return (
        <g transform="rotate(-35 50 56)">
          <rect x="6" y="52" width="66" height="12" rx="6" />
          <rect x="64" y="46" width="30" height="14" rx="4" />
          <path d="M70 46 V32 M77 46 V32 M84 46 V32 M91 46 V34" fill="none" />
        </g>
      );
    case "bag":
      return (
        <>
          <path d="M38 28 C38 16 62 16 62 28" fill="none" />
          <rect x="24" y="28" width="52" height="60" rx="12" />
          <rect x="34" y="58" width="32" height="22" rx="5" />
          <path d="M34 44 H66" fill="none" />
        </>
      );
    case "suitcase":
      return (
        <>
          <path d="M40 34 V24 H60 V34" fill="none" />
          <rect x="16" y="34" width="68" height="48" rx="7" />
          <path d="M34 34 V82 M66 34 V82" fill="none" />
        </>
      );
    case "bottle":
      return (
        <>
          <path d="M44 22 C44 12 56 12 56 22 Z" />
          <rect x="38" y="22" width="24" height="8" rx="2" />
          <rect x="34" y="30" width="32" height="58" rx="10" />
          <path d="M34 50 H44 M34 62 H44 M34 74 H44" fill="none" />
        </>
      );
    case "rocket":
      return (
        <>
          <path d="M36 68 L22 82 L24 62 Z M64 68 L78 82 L76 62 Z" />
          <path d="M50 8 C68 22 70 50 64 72 H36 C30 50 32 22 50 8 Z" />
          <circle cx="50" cy="38" r="9" />
          <path d="M42 72 L46 90 L50 80 L54 90 L58 72 Z" />
        </>
      );
    case "leaf":
      return (
        <>
          <path d="M20 80 C18 40 46 16 84 16 C84 54 60 82 20 80 Z" />
          <path d="M20 80 C40 60 56 42 72 28" fill="none" />
        </>
      );
    case "mushroom":
      return (
        <>
          <path d="M40 54 C38 70 36 80 38 88 H62 C64 80 62 70 60 54 Z" />
          <path d="M12 56 C12 30 30 16 50 16 C70 16 88 30 88 56 Z" />
          <circle cx="34" cy="38" r="6" />
          <circle cx="58" cy="30" r="5" />
          <circle cx="68" cy="46" r="5" />
        </>
      );
    case "flame":
      return (
        <>
          <path d="M50 10 C58 28 78 38 76 62 C74 80 62 90 50 90 C38 90 26 80 24 62 C23 48 32 40 36 30 C40 40 44 42 46 42 C44 30 46 20 50 10 Z" />
          <path d="M50 52 C56 60 62 66 60 76 C58 84 42 84 40 76 C38 68 46 62 50 52 Z" />
        </>
      );
    case "circle":
      return <circle cx="50" cy="50" r="36" />;
    case "square":
      return <rect x="16" y="16" width="68" height="68" rx="4" />;
    case "triangle":
      return <polygon points="50,12 88,84 12,84" strokeLinejoin="round" />;
    case "chair":
      return (
        <>
          <path d="M22 18 C30 16 36 20 36 30 V54 H76 C82 54 84 60 80 64 H30 C24 64 20 60 20 54 V24 C20 21 20 19 22 18 Z" />
          <path d="M50 64 V82 M34 86 H66" fill="none" />
          <path d="M76 54 L88 40" fill="none" />
          <circle cx="88" cy="36" r="5" />
        </>
      );
    case "hug":
      return (
        <>
          <circle cx="36" cy="30" r="13" />
          <circle cx="66" cy="38" r="10" />
          <path d="M18 90 C18 60 26 48 36 48 C46 48 54 60 54 90 Z" />
          <path d="M50 90 C50 68 56 54 66 54 C76 54 82 68 82 90 Z" />
          <path d="M44 62 C54 58 62 64 70 70" fill="none" />
        </>
      );
    case "baby":
      return (
        <>
          <path d="M22 58 C22 82 78 82 78 58 Z" />
          <circle cx="50" cy="40" r="20" />
          <path d="M44 22 C46 16 52 16 52 22" fill="none" />
          <circle cx="43" cy="40" r="2.5" />
          <circle cx="57" cy="40" r="2.5" />
          <path d="M45 48 Q50 52 55 48" fill="none" />
          <path d="M14 58 H86" fill="none" />
        </>
      );
  }
}

export function Icon({
  id, x = 0, y = 0, size = 100, stroke = 4,
}: { id: IconId; x?: number; y?: number; size?: number; stroke?: number }) {
  const s = size / 100;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" stroke="#111" strokeWidth={stroke / s} strokeLinecap="round" strokeLinejoin="round">
      <IconShape id={id} />
    </g>
  );
}

/** Standalone SVG wrapper for a single icon. */
export function IconSvg({ id, stroke = 4, className }: { id: IconId; stroke?: number; className?: string }) {
  return (
    <svg viewBox="-4 -4 108 108" className={className} aria-hidden>
      <Icon id={id} stroke={stroke} />
    </svg>
  );
}
