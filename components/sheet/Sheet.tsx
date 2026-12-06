// A4 printable page renderer. Sizes are in container-query units (cqw) so the page
// scales perfectly from a phone preview to a 210mm print.
"use client";
import type { Art, SheetPage, SheetSpec } from "@/lib/sheet/types";
import { ActivityBlock, isWide } from "./Activities";

function ArtView({ art }: { art: Art }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={art.src} alt={art.alt} className="h-full w-full object-contain" />;
}

function Page({ page, spec, index, total }: { page: SheetPage; spec: SheetSpec; index: number; total: number }) {
  const acts = page.activities;
  const ctx = { band: spec.band, stroke: spec.stroke };
  // Lay out activities: wide ones span both columns; a lonely last half-block spans too.
  const spans: boolean[] = [];
  let col = 0;
  let rows = 0;
  acts.forEach((a, i) => {
    const wide = isWide(a) || acts.length === 1;
    const nextIsHalf = i + 1 < acts.length && !isWide(acts[i + 1]);
    if (wide || (col === 0 && !nextIsHalf)) {
      spans.push(true);
      rows++;
      col = 0;
      return;
    }
    spans.push(false);
    if (col === 0) rows++;
    col = col === 0 ? 1 : 0;
  });
  const artGrow = page.art ? page.artShare : 0;
  const actGrow = acts.length ? 1 - artGrow : 0;

  return (
    <article className="sheet-page relative mx-auto flex aspect-[210/297] w-full flex-col overflow-hidden bg-white font-sheet text-black [container-type:inline-size]">
      <div className="flex h-full flex-col px-[6cqw] pb-[4.5cqw] pt-[5cqw]">
        {/* header */}
        <header className="flex items-start justify-between gap-[3cqw] border-b-[0.25cqw] border-black/80 pb-[2cqw]">
          <div className="min-w-0">
            <h2 className="text-[5.2cqw] font-bold leading-[1.1]">{page.title}</h2>
            {page.subtitle && <p className="mt-[0.8cqw] text-[2.6cqw] text-black/70">{page.subtitle}</p>}
          </div>
          <div className="shrink-0 space-y-[1.2cqw] pt-[0.6cqw] text-[2.2cqw] text-black/70">
            <div className="flex items-end gap-[1cqw]">שם: <span className="inline-block w-[18cqw] border-b-[0.2cqw] border-black/60" /></div>
            <div className="flex items-end gap-[1cqw]">תאריך: <span className="inline-block w-[15.5cqw] border-b-[0.2cqw] border-black/60" /></div>
          </div>
        </header>

        {/* body */}
        <div className="flex min-h-0 flex-1 flex-col gap-[2.5cqw] py-[2.5cqw]">
          {page.art && (
            <div className="min-h-0" style={{ flexGrow: artGrow, flexBasis: 0 }}>
              <ArtView art={page.art} />
            </div>
          )}
          {acts.length > 0 && (
            <div
              className="grid min-h-0 grid-cols-2 gap-[2.2cqw]"
              style={{ flexGrow: actGrow, flexBasis: 0, gridTemplateRows: `repeat(${Math.max(1, rows)}, minmax(0, 1fr))` }}
            >
              {acts.map((a, i) => (
                <div key={i} className={`flex min-h-0 flex-col ${spans[i] ? "col-span-2" : ""}`}>
                  <ActivityBlock a={a} ctx={ctx} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* footer */}
        <footer className="flex items-end justify-between gap-[3cqw]">
          {page.momTip ? (
            <div className="min-w-0 flex-1 rounded-[1.5cqw] border-[0.2cqw] border-black/30 px-[2cqw] py-[1.3cqw] text-[2.05cqw] leading-snug text-black/75">
              <span className="font-semibold text-black">טיפ לאמא · </span>
              {page.momTip}
            </div>
          ) : <span />}
          <div className="shrink-0 text-left text-[1.8cqw] leading-tight text-black/45">
            <div className="font-semibold tracking-wide" dir="ltr">aiMom</div>
            {total > 1 && <div>דף {index + 1} מתוך {total}</div>}
          </div>
        </footer>
      </div>
    </article>
  );
}

export function Sheet({ spec }: { spec: SheetSpec }) {
  return (
    <div className="print-area space-y-6 print:space-y-0">
      {spec.pages.map((p, i) => (
        <div key={i} className="sheet-wrap">
          <Page page={p} spec={spec} index={i} total={spec.pages.length} />
        </div>
      ))}
    </div>
  );
}
