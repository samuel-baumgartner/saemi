import { getServerCalendarDateString } from '@/lib/dateUtils'
import { UNPRODUCTIVE_DAY_LIMIT_MAX_MIN } from '@/lib/goalConfig'
import { buildLimitStatus, setUnproductiveDayLimit } from '@/lib/unproductiveLimit'
import {
  invalidateWidgetDayCacheForUser,
  loadWidgetDayBundleCached,
} from '@/lib/widgetDayDataCache'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

/**
 * Body: `{ date?: "YYYY-MM-DD", minutes: number | null }` (or `hours`).
 * `minutes: null` goes back to the normal schedule. Returns the new limit status.
 */
export async function handleSetDayLimit(
  userId: string,
  body: unknown,
  source: string
): Promise<{ status: number; json: unknown }> {
  if (body === null || typeof body !== 'object') {
    return { status: 400, json: { error: 'Expected { minutes } or { hours }' } }
  }
  const b = body as Record<string, unknown>
  const date =
    typeof b.date === 'string' && DATE_RE.test(b.date)
      ? b.date
      : getServerCalendarDateString()

  let minutes: number | null
  if (b.minutes === null || b.hours === null) {
    minutes = null
  } else if (typeof b.minutes === 'number' && Number.isFinite(b.minutes)) {
    minutes = b.minutes
  } else if (typeof b.hours === 'number' && Number.isFinite(b.hours)) {
    minutes = b.hours * 60
  } else {
    return { status: 400, json: { error: 'Expected { minutes } or { hours }' } }
  }
  if (minutes !== null && (minutes < 0 || minutes > UNPRODUCTIVE_DAY_LIMIT_MAX_MIN)) {
    return {
      status: 400,
      json: { error: `minutes must be 0..${UNPRODUCTIVE_DAY_LIMIT_MAX_MIN}` },
    }
  }

  await setUnproductiveDayLimit(userId, date, minutes, source)
  invalidateWidgetDayCacheForUser(userId)
  const bundle = await loadWidgetDayBundleCached(userId, date, { bypassCache: true })
  return {
    status: 200,
    json: buildLimitStatus(date, bundle.goals, bundle.sessions, bundle),
  }
}
