/** Larkwell's mark, drawn for this demo. */
export function Logo({ size = 26 }: { size?: number }) {
  return (
    <svg viewBox="0 0 28 28" width={size} height={size} aria-hidden="true" focusable="false" style={{ display: 'block', flexShrink: 0 }}>
      <rect width="28" height="28" rx="7" fill="var(--accent-solid, #047857)" />
      <path d="M8 7v11.5h12.5M12.5 14.5c4.2 0 7.2-2.3 8-7-4.9.2-8 2.5-8 7z" fill="none" stroke="var(--on-accent, #fff)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
