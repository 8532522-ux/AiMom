// Age-tailored activity blocks rendered as crisp black-and-white vector art.
"use client";
import type { Activity, AgeBand, IconId } from "@/lib/sheet/types";
import { rng, shuffle } from "@/lib/sheet/random";
import { Icon, IconSvg } from "./Icon";

const S = "#111";

interface Ctx {
  band: AgeBand;
  stroke: number; // base stroke for 600-unit drawings
}

// ---------- individual activities ----------

function Match({ a, ctx }: { a: Extract<Activity, { type: "match" }>; ctx: Ctx }) {
  const n = a.pairs.length;
  const rowH = 100;
  const H = n * rowH;
  const size = ctx.band === "toddler" ? 80 : 70;
  const sw = ctx.stroke * 0.9;
  return (
    <svg viewBox={`0 0 400 ${H}`} className="h-full w-full" preserveAspectRatio="xMidYMid meet">
      {a.pairs.map((id, i) => {
        const y = i * rowH + (rowH - size) / 2;
        return (
          <g key={i}>
            <Icon id={id} x={400 - size - 10} y={y} size={size} stroke={sw} />
            <circle cx={400 - size - 34} cy={i * rowH + rowH / 2} r={7} fill={S} />
            <Icon id={a.pairs[a.order[i]]} x={10} y={y} size={size} stroke={sw} />
            <circle cx={size + 34} cy={i * rowH + rowH / 2} r={7} fill={S} />
          </g>
        );
      })}
    </svg>
  );
}

type Cell = { t: boolean; r: boolean; b: boolean; l: boolean; v: boolean };

function buildMaze(n: number, seed: number): Cell[][] {
  const rand = rng(seed);
  const g: Cell[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => ({ t: true, r: true, b: true, l: true, v: false })));
  const stack: [number, number][] = [[0, n - 1]];
  g[0][n - 1].v = true;
  while (stack.length) {
    const [y, x] = stack[stack.length - 1];
    const nb: [number, number, string][] = [];
    if (y > 0 && !g[y - 1][x].v) nb.push([y - 1, x, "t"]);
    if (x < n - 1 && !g[y][x + 1].v) nb.push([y, x + 1, "r"]);
    if (y < n - 1 && !g[y + 1][x].v) nb.push([y + 1, x, "b"]);
    if (x > 0 && !g[y][x - 1].v) nb.push([y, x - 1, "l"]);
    if (!nb.length) { stack.pop(); continue; }
    const [ny, nx, d] = nb[Math.floor(rand() * nb.length)];
    const c = g[y][x], o = g[ny][nx];
    if (d === "t") { c.t = false; o.b = false; }
    if (d === "r") { c.r = false; o.l = false; }
    if (d === "b") { c.b = false; o.t = false; }
    if (d === "l") { c.l = false; o.r = false; }
    o.v = true;
    stack.push([ny, nx]);
  }
  g[0][n - 1].t = false; // entrance top-right (RTL start)
  g[n - 1][0].b = false; // exit bottom-left
  return g;
}

function Maze({ a, ctx }: { a: Extract<Activity, { type: "maze" }>; ctx: Ctx }) {
  const n = a.size;
  const cell = 40;
  const W = n * cell;
  const top = 84;
  const g = buildMaze(n, a.seed);
  const sw = ctx.band === "school" ? 3.5 : 5;
  const segs: string[] = [];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const c = g[y][x];
      const X = x * cell, Y = top + y * cell;
      if (c.t) segs.push(`M${X} ${Y}H${X + cell}`);
      if (c.l) segs.push(`M${X} ${Y}V${Y + cell}`);
      if (x === n - 1 && c.r) segs.push(`M${X + cell} ${Y}V${Y + cell}`);
      if (y === n - 1 && c.b) segs.push(`M${X} ${Y + cell}H${X + cell}`);
    }
  return (
    <svg viewBox={`-10 0 ${W + 20} ${W + top * 2}`} className="h-full w-full" preserveAspectRatio="xMidYMid meet">
      <path d={segs.join("")} fill="none" stroke={S} strokeWidth={sw} strokeLinecap="round" />
      <Icon id={a.start} x={W - cell * 1.5} y={4} size={cell * 1.8} stroke={4} />
      <Icon id={a.end} x={-cell * 0.3} y={top + W + 6} size={cell * 1.8} stroke={4} />
    </svg>
  );
}

function Count({ a, ctx }: { a: Extract<Activity, { type: "count" }>; ctx: Ctx }) {
  const rand = rng(a.seed);
  const items: IconId[] = a.groups.flatMap((gr) => Array<IconId>(gr.n).fill(gr.icon));
  const total = items.length;
  const W = 400, H = 200;
  const cols = Math.max(2, Math.ceil(Math.sqrt(total * 1.15 * (W / H))));
  const rows = Math.max(1, Math.ceil((total * 1.15) / cols));
  const cw = W / cols, ch = H / rows;
  const cells = shuffle(Array.from({ length: cols * rows }, (_, i) => i), rand).slice(0, total);
  const size = Math.min(cw, ch) * 0.88;
  const showBoxes = ctx.band !== "toddler";
  return (
    <div className="flex h-full flex-col">
      <svg viewBox={`0 0 ${W} ${H}`} className="min-h-0 w-full flex-1" preserveAspectRatio="xMidYMid meet">
        {items.map((id, i) => {
          const c = cells[i];
          const x = (c % cols) * cw + (cw - size) / 2 + (rand() - 0.5) * (cw - size) * 0.5;
          const y = Math.floor(c / cols) * ch + (ch - size) / 2 + (rand() - 0.5) * (ch - size) * 0.5;
          return <Icon key={i} id={id} x={x} y={y} size={size} stroke={ctx.band === "school" ? 3 : 4} />;
        })}
      </svg>
      {showBoxes && (
        <div className="flex items-center justify-center gap-[2cqw] pt-[1cqw] text-[3cqw] font-semibold">
          {a.groups.map((gr, i) => (
            <span key={i} className="flex items-center gap-[1cqw]">
              {i > 0 && ctx.band === "school" && <span className="ms-[0.5cqw]">+</span>}
              <IconSvg id={gr.icon} stroke={6} className="h-[4.2cqw] w-[4.2cqw]" />
              <span className="inline-block h-[5cqw] w-[6cqw] rounded-[0.8cqw] border-[0.3cqw] border-black" />
            </span>
          ))}
          {ctx.band === "school" && a.groups.length > 1 && (
            <>
              <span>=</span>
              <span className="inline-block h-[5cqw] w-[7cqw] rounded-[0.8cqw] border-[0.3cqw] border-black" />
            </>
          )}
        </div>
      )}
    </div>
  );
}

function Trace({ a }: { a: Extract<Activity, { type: "trace" }> }) {
  const rows = a.repeat + 1;
  const rowH = 100;
  const fs = 74;
  const W = Math.max(300, Array.from(a.text).length * 62 + 60);
  return (
    <svg viewBox={`0 0 ${W} ${rows * rowH}`} className="h-full w-full" preserveAspectRatio="xMidYMid meet">
      {Array.from({ length: rows }, (_, i) => {
        const base = i * rowH + 80;
        const practice = i === rows - 1;
        return (
          <g key={i}>
            <path d={`M6 ${base} H${W - 6}`} stroke={S} strokeWidth={2.2} />
            <path d={`M6 ${base - 54} H${W - 6}`} stroke="#9a9a9a" strokeWidth={1.4} strokeDasharray="6 6" />
            {!practice && (
              <text
                x={W / 2} y={base} textAnchor="middle" fontSize={fs} fontFamily="Rubik Variable, sans-serif" fontWeight={500}
                fill="none" stroke={S} strokeWidth={2.6} strokeDasharray="3 5" strokeLinecap="round"
              >
                {a.text}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function MissingLetter({ a }: { a: Extract<Activity, { type: "missingLetter" }> }) {
  const rowH = 100;
  const box = 74;
  return (
    <svg viewBox={`0 0 520 ${a.items.length * rowH}`} className="h-full w-full" preserveAspectRatio="xMidYMid meet">
      {a.items.map((it, i) => {
        const y = i * rowH + (rowH - box) / 2;
        const letters = Array.from(it.word);
        return (
          <g key={i}>
            <Icon id={it.icon} x={520 - 86} y={y - 4} size={82} stroke={3.5} />
            {letters.map((ch, j) => {
              const x = 520 - 120 - (j + 1) * (box + 12);
              return (
                <g key={j}>
                  <rect x={x} y={y} width={box} height={box} rx={10} fill="#fff" stroke={S} strokeWidth={3.5} />
                  {j !== it.missing && (
                    <text x={x + box / 2} y={y + box / 2 + 17} textAnchor="middle" fontSize="48" fontWeight={500} fontFamily="Rubik Variable, sans-serif" fill={S}>{ch}</text>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

function Pattern({ a }: { a: Extract<Activity, { type: "pattern" }> }) {
  const n = a.sequence.length + 1;
  const cell = 100;
  return (
    <svg viewBox={`0 0 ${n * cell} ${cell}`} className="h-full w-full" preserveAspectRatio="xMidYMid meet">
      {a.sequence.map((id, i) => <Icon key={i} id={id} x={(n - 1 - i) * cell + 10} y={10} size={cell - 20} stroke={4} />)}
      <rect x={12} y={12} width={cell - 24} height={cell - 24} rx={12} fill="#fff" stroke={S} strokeWidth={3.5} strokeDasharray="10 8" />
    </svg>
  );
}

function SameAs({ a }: { a: Extract<Activity, { type: "sameAs" }> }) {
  const n = a.options.length;
  const W = 170 + 40 + n * 130;
  return (
    <svg viewBox={`0 0 ${W} 170`} className="h-full w-full" preserveAspectRatio="xMidYMid meet">
      <rect x={W - 165} y={5} width={160} height={160} rx={22} fill="#fff" stroke={S} strokeWidth={5} />
      <Icon id={a.target} x={W - 150} y={20} size={130} stroke={6} />
      <path d={`M${W - 185} 85 H${W - 225} M${W - 210} 70 L${W - 225} 85 L${W - 210} 100`} fill="none" stroke={S} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      {a.options.map((id, i) => <Icon key={i} id={id} x={(n - 1 - i) * 130 + 8} y={30} size={112} stroke={6} />)}
    </svg>
  );
}

function BigSmall({ a }: { a: Extract<Activity, { type: "bigSmall" }> }) {
  return (
    <svg viewBox="0 0 440 200" className="h-full w-full" preserveAspectRatio="xMidYMid meet">
      <Icon id={a.icon} x={10} y={110} size={85} stroke={6} />
      <Icon id={a.icon} x={125} y={5} size={190} stroke={6} />
      <Icon id={a.icon} x={345} y={110} size={85} stroke={6} />
    </svg>
  );
}

function DiffPanel({ x, full }: { x: number; full: boolean }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x="0" y="0" width="280" height="220" rx="14" fill="#fff" stroke={S} strokeWidth={4} />
      <g fill="#fff" stroke={S} strokeWidth={4} strokeLinejoin="round">
        <rect x="35" y="125" width="100" height="75" />
        <polygon points="22,130 85,72 148,130" />
        <rect x="48" y="140" width="22" height="22" />
        {full && <rect x="96" y="158" width="26" height="42" />}
      </g>
      <Icon id="tree" x={160} y={90} size={110} stroke={4} />
      <Icon id="sun" x={190} y={10} size={70} stroke={4} />
      {full && <Icon id="cloud" x={60} y={0} size={80} stroke={4} />}
      {full && <Icon id="flower" x={150} y={160} size={50} stroke={4} />}
      <path d="M10 200 H270" stroke={S} strokeWidth={4} />
    </g>
  );
}

function Differences() {
  // Stacked panels fit a half-width block; full width shows them side by side.
  return (
    <>
      <svg viewBox="0 0 300 470" className="h-full w-full" preserveAspectRatio="xMidYMid meet">
        <g transform="translate(-300 0)"><DiffPanel x={310} full /></g>
        <g transform="translate(0 240)"><DiffPanel x={10} full={false} /></g>
      </svg>
    </>
  );
}

function FaceIcon({ kind }: { kind: number }) {
  const mouths = [
    <path key="m" d="M-22 12 Q0 34 22 12" fill="none" />,
    <path key="m" d="M-20 10 Q0 40 20 10 Z" fill="#fff" />,
    <path key="m" d="M-18 22 Q-9 14 0 22 Q9 30 18 22" fill="none" />,
    <circle key="m" cy="18" r="7" fill="#fff" />,
  ];
  const brows = [
    null,
    <path key="b" d="M-26 -22 Q-16 -30 -8 -24 M8 -24 Q16 -30 26 -22" fill="none" />,
    <path key="b" d="M-26 -20 L-10 -26 M10 -26 L26 -20" fill="none" />,
    <path key="b" d="M-26 -22 L-10 -22 M8 -30 Q18 -34 26 -26" fill="none" />,
  ];
  return (
    <svg viewBox="-50 -50 100 100" className="h-full w-full" aria-hidden>
      <g stroke={S} strokeWidth={4} strokeLinecap="round" fill="#fff">
        <circle r="44" />
        <circle cx="-15" cy="-8" r="4.5" fill={S} stroke="none" />
        <circle cx="15" cy="-8" r="4.5" fill={S} stroke="none" />
        {mouths[kind]}
        {brows[kind]}
      </g>
    </svg>
  );
}

function Feelings({ a }: { a: Extract<Activity, { type: "feelings" }> }) {
  return (
    <div className="grid h-full grid-cols-4 items-center gap-[2cqw]">
      {a.labels.map((l, i) => (
        <div key={i} className="flex flex-col items-center gap-[0.8cqw]">
          <div className="h-[12cqw] w-[12cqw]"><FaceIcon kind={i} /></div>
          <span className="text-[2.6cqw] font-medium">{l}</span>
          <span className="h-[3.2cqw] w-[3.2cqw] rounded-full border-[0.3cqw] border-black" />
        </div>
      ))}
    </div>
  );
}

function Steps({ a, ctx }: { a: Extract<Activity, { type: "steps" }>; ctx: Ctx }) {
  return (
    <div className="flex h-full items-stretch gap-[1.5cqw]">
      {a.steps.map((s, i) => (
        <div key={i} className="relative flex flex-1 flex-col items-center justify-between rounded-[1.5cqw] border-[0.3cqw] border-black p-[1.2cqw]">
          {a.numbered && (
            <span className="absolute -top-[1.8cqw] right-[1cqw] flex h-[3.6cqw] w-[3.6cqw] items-center justify-center rounded-full border-[0.3cqw] border-black bg-white text-[2.2cqw] font-bold">
              {i + 1}
            </span>
          )}
          <IconSvg id={s.icon} stroke={ctx.band === "toddler" ? 7 : 5} className="min-h-0 w-[70%] flex-1" />
          <span className="pt-[0.6cqw] text-center text-[2.4cqw] font-medium leading-tight">{s.text}</span>
        </div>
      ))}
    </div>
  );
}

function Draw({ a }: { a: Extract<Activity, { type: "draw" }> }) {
  return <div className="h-full w-full rounded-[1.5cqw] border-[0.3cqw] border-dashed border-black/70">{a.hint && <p className="p-[1cqw] text-[2.2cqw] text-black/60">{a.hint}</p>}</div>;
}

// ---------- block wrapper ----------

export function isWide(a: Activity) {
  return ["feelings", "steps", "draw"].includes(a.type);
}

export function ActivityBlock({ a, ctx }: { a: Activity; ctx: Ctx }) {
  let body: React.ReactNode = null;
  switch (a.type) {
    case "match": body = <Match a={a} ctx={ctx} />; break;
    case "maze": body = <Maze a={a} ctx={ctx} />; break;
    case "count": body = <Count a={a} ctx={ctx} />; break;
    case "trace": body = <Trace a={a} />; break;
    case "missingLetter": body = <MissingLetter a={a} />; break;
    case "pattern": body = <Pattern a={a} />; break;
    case "sameAs": body = <SameAs a={a} />; break;
    case "bigSmall": body = <BigSmall a={a} />; break;
    case "differences": body = <Differences />; break;
    case "feelings": body = <Feelings a={a} />; break;
    case "steps": body = <Steps a={a} ctx={ctx} />; break;
    case "draw": body = <Draw a={a} />; break;
    case "sequence": body = null; break;
  }
  return (
    <section className="flex h-full min-h-0 flex-col rounded-[2cqw] border-[0.25cqw] border-black/80 p-[1.8cqw]">
      <h3 className="mb-[1.2cqw] font-sheet text-[2.9cqw] font-semibold leading-tight">{a.title}</h3>
      <div className="relative min-h-0 flex-1">
        <div className="absolute inset-0">{body}</div>
      </div>
    </section>
  );
}
