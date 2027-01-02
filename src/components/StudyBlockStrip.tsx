import { BREAK_STRIPES, type StudyBlock } from '@/lib/studyBlocks'

/** Thin bar showing tracked time (solid) and breaks (striped), to scale. */
export function StudyBlockStrip({
  block,
  until,
  barClass = 'bg-emerald-400',
}: {
  block: StudyBlock
  /** Extends the strip with the break that is going on now. */
  until?: Date
  barClass?: string
}) {
  const parts: { key: string; ms: number; isBreak: boolean }[] = []
  block.segments.forEach((s, i) => {
    const next = block.segments[i + 1]
    const end = s.endTime ?? block.end
    parts.push({
      key: s.id,
      ms: end.getTime() - s.startTime.getTime(),
      isBreak: false,
    })
    const breakEnd = next ? next.startTime : until
    if (breakEnd && breakEnd > end) {
      parts.push({
        key: `${s.id}-break`,
        ms: breakEnd.getTime() - end.getTime(),
        isBreak: true,
      })
    }
  })
  return (
    <div className="flex h-1.5 w-full gap-0.5" aria-hidden="true">
      {parts.map((p) => (
        <div
          key={p.key}
          className={`min-w-1 rounded-full ${p.isBreak ? 'bg-white/5' : barClass}`}
          style={{
            flex: `${Math.max(1, p.ms)} 1 0`,
            ...(p.isBreak ? { backgroundImage: BREAK_STRIPES } : {}),
          }}
        />
      ))}
    </div>
  )
}
