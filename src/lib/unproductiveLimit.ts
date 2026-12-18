import { prisma } from '@/lib/prisma'
import {
  fixedUnproductiveDayLimit,
  nextUnproductiveUnlock,
  unproductiveBudgetLimitMinutes,
  unproductiveBudgetProgressParts,
  unproductiveMinutesToday,
  UNPRODUCTIVE_DAY_LIMIT_MAX_MIN,
  type DailyGoalDef,
} from '@/lib/goalConfig'
import type { TimeSession } from '@/types/task'

/**
 * `UnproductiveExtraGrant` rows with this source hold the allowance set for a whole day
 * (in `minutes`; the newest row wins, a negative value clears it). Every other source is a
 * hold-to-unlock grant that adds to the allowance. Same table, so no migration is needed.
 */
export const DAY_LIMIT_SOURCE = 'day-limit'

export type UnproductiveAllowance = {
  /** Sum of hold-to-unlock grants on the day. */
  extraMinutes: number
  /**
   * Allowance set for the day on the website; null = cleared there (normal schedule),
   * undefined = never set (an old code override may still apply).
   */
  dayLimitMinutes: number | null | undefined
}

/** Extra grants and the day's set allowance (zeros if the grants table is missing). */
export async function loadUnproductiveAllowance(
  userId: string,
  date: string
): Promise<UnproductiveAllowance> {
  try {
    const rows = await prisma.unproductiveExtraGrant.findMany({
      where: { userId: { equals: userId, mode: 'insensitive' }, date },
      orderBy: { createdAt: 'asc' },
      select: { minutes: true, source: true },
    })
    let extraMinutes = 0
    let dayLimitMinutes: number | null | undefined = undefined
    for (const r of rows) {
      if (r.source === DAY_LIMIT_SOURCE) {
        dayLimitMinutes = r.minutes >= 0 ? r.minutes : null
      } else {
        extraMinutes += r.minutes
      }
    }
    return { extraMinutes, dayLimitMinutes }
  } catch (e) {
    console.warn('loadUnproductiveAllowance failed (migration applied?)', e)
    return { extraMinutes: 0, dayLimitMinutes: undefined }
  }
}

/**
 * Sets the whole Instagram + YouTube allowance for `date` (null = back to the normal
 * 00:00 / 12:00 / 19:00 schedule). Extra minutes already claimed stay on top.
 */
export async function setUnproductiveDayLimit(
  userId: string,
  date: string,
  minutes: number | null,
  source: string
): Promise<void> {
  const value =
    minutes === null
      ? -1
      : Math.min(UNPRODUCTIVE_DAY_LIMIT_MAX_MIN, Math.max(0, Math.round(minutes)))
  await prisma.unproductiveExtraGrant.create({
    data: { userId, date, minutes: value, source: DAY_LIMIT_SOURCE },
  })
  console.info('unproductive day limit set', { date, minutes: value, source })
}

/** JSON body of the limit status endpoints (browser extension, Android blocker, firewall). */
export function buildLimitStatus(
  date: string,
  goals: DailyGoalDef[],
  sessions: TimeSession[],
  allowance: UnproductiveAllowance
) {
  const { extraMinutes, dayLimitMinutes } = allowance
  const now = new Date()
  const minutes = unproductiveMinutesToday(sessions, now)
  const limitMinutes = unproductiveBudgetLimitMinutes(
    date,
    extraMinutes,
    now,
    dayLimitMinutes
  )
  const isOverLimit = limitMinutes > 0 ? minutes >= limitMinutes : minutes > 0
  const budgetProgress = unproductiveBudgetProgressParts(goals, sessions)
  const nextUnlock = nextUnproductiveUnlock(date, now, dayLimitMinutes)
  return {
    date,
    unproductiveMinutes: minutes,
    limitMinutes,
    extraMinutes,
    /** Fixed allowance for the day (set on the website), or null while the schedule applies. */
    dayLimitMinutes: fixedUnproductiveDayLimit(date, dayLimitMinutes),
    isOverLimit,
    remainingMinutes: Math.max(0, limitMinutes - minutes),
    nextUnlockAt: nextUnlock?.at.toISOString() ?? null,
    nextUnlockMinutes: nextUnlock?.minutes ?? null,
    budgetFraction: Math.round(budgetProgress.fraction * 10_000) / 10_000,
    budgetCreditedMinutes: budgetProgress.creditedMinutes,
    budgetTotalTargetMinutes: budgetProgress.totalTargetMinutes,
  }
}

export type LimitStatus = ReturnType<typeof buildLimitStatus>
