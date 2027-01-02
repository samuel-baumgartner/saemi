import type { TimeSession } from '@/types/task'

/** Breaks up to this long stay inside one block. */
export const SHORT_BREAK_MS = 30 * 60 * 1000
/** Breaks up to this long start a new block that is still linked to the one before. */
export const LINKED_BREAK_MS = 2 * 60 * 60 * 1000

export type StudyBlock = {
  key: string
  activity: string
  /** Oldest first; more than one when the timer was stopped and continued. */
  segments: TimeSession[]
  start: Date
  end: Date
  isRunning: boolean
  /** Time actually tracked, without the breaks. */
  workedMs: number
  /** Same activity continued after a medium break: where that break began. */
  linkedBreakStart?: Date
}

const sameActivity = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase()

/**
 * Groups timer sessions: same activity again after a short break is one block, after a
 * medium break a linked block, after a long one an unrelated block. Another timer or
 * manual session in between always separates them.
 */
export function buildStudyBlocks(
  sessions: TimeSession[],
  now: Date = new Date()
): StudyBlock[] {
  const sorted = sessions
    .filter((s) => s.source === 'tracked' || s.source === 'manual' || !s.source)
    .sort((a, b) => a.startTime.getTime() - b.startTime.getTime())

  const blocks: StudyBlock[] = []
  let previous: TimeSession | null = null
  for (const s of sorted) {
    const end = s.endTime ?? new Date(Math.max(now.getTime(), s.startTime.getTime()))
    const ms = Math.max(0, end.getTime() - s.startTime.getTime())
    const last = blocks[blocks.length - 1]
    const gapMs = last ? s.startTime.getTime() - last.end.getTime() : Infinity
    const related =
      last &&
      previous?.source !== 'manual' &&
      s.source !== 'manual' &&
      !last.isRunning &&
      gapMs >= 0 &&
      sameActivity(last.activity, s.activity)
    previous = s

    if (related && gapMs <= SHORT_BREAK_MS) {
      last.segments.push(s)
      last.end = end
      last.isRunning = !s.endTime
      last.workedMs += ms
      continue
    }
    blocks.push({
      key: s.id,
      activity: s.activity,
      segments: [s],
      start: s.startTime,
      end,
      isRunning: !s.endTime,
      workedMs: ms,
      ...(related && gapMs <= LINKED_BREAK_MS ? { linkedBreakStart: last.end } : {}),
    })
  }
  return blocks
}

/** "45s", "12m", "1h 20m" */
export function formatShortDuration(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(seconds / 60)
  if (minutes < 1) return `${seconds}s`
  if (minutes < 60) return `${minutes}m`
  return minutes % 60 === 0
    ? `${Math.floor(minutes / 60)}h`
    : `${Math.floor(minutes / 60)}h ${minutes % 60}m`
}

/** Diagonal stripes used for breaks inside a block. */
export const BREAK_STRIPES =
  'repeating-linear-gradient(135deg, rgba(255,255,255,0.16) 0 2px, transparent 2px 6px)'
