// Small UI glyphs (outline, 24px grid) used in the studio chrome.
const paths: Record<string, React.ReactNode> = {
  photo: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <circle cx="9" cy="10" r="1.8" />
      <path d="M21 16l-5-5-8 8" />
    </>
  ),
  hero: <path d="M12 3l2.5 5.6 6 .6-4.5 4 1.3 6-5.3-3.1-5.3 3.1 1.3-6-4.5-4 6-.6z" />,
  play: (
    <>
      <path d="M9 4h6v3a2 2 0 104 0V4h0a1 1 0 011 1v5h-3a2 2 0 100 4h3v5a1 1 0 01-1 1h-5v-3a2 2 0 10-4 0v3H5a1 1 0 01-1-1v-5h3a2 2 0 100-4H4V5a1 1 0 011-1z" />
    </>
  ),
  moment: (
    <>
      <path d="M5 20c0-8 5-14 14-15 0 9-6 14-14 15z" />
      <path d="M5 20c3-4 6-7 10-10" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V5M7.5 9.5L12 5l4.5 4.5" />
      <path d="M4 15v3a2 2 0 002 2h12a2 2 0 002-2v-3" />
    </>
  ),
  print: (
    <>
      <path d="M7 9V4h10v5" />
      <rect x="3" y="9" width="18" height="8" rx="2" />
      <path d="M7 14h10v6H7z" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 12a8 8 0 11-2.3-5.7" />
      <path d="M20 4v4h-4" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6L6 18" />,
  lock: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 018 0v3" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  arrow: <path d="M15 6l-6 6 6 6" />,
};

export function Glyph({ name, className = "h-5 w-5" }: { name: keyof typeof paths | string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {paths[name]}
    </svg>
  );
}
