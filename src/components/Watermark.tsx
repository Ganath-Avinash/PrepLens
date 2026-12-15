/** A quiet "PrepLens" mark for the corner of a code panel, so screenshots of a run say where they came from. */
export function Watermark() {
  return (
    <span className="pointer-events-none select-none text-[11px] font-semibold tracking-wide text-code-dim/80" aria-hidden="true">
      PrepLens
    </span>
  )
}
