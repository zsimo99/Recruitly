/** Animated gradient glow + grid backdrop for hero areas. */
export function Aurora({ grid = true }: { grid?: boolean }) {
  return (
    <div className="aurora" aria-hidden>
      <span className="aurora-blob a" />
      <span className="aurora-blob b" />
      <span className="aurora-blob c" />
      {grid && <div className="grid-bg" />}
      <div className="noise" />
    </div>
  );
}
