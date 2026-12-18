import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getDbUserId } from '@/lib/authDbUser'
import { resolveSessionsOwnerUserId } from '@/lib/sessionsOwnerUserId'
import { handleSetDayLimit } from '@/lib/unproductiveDayLimitRequest'

export const dynamic = 'force-dynamic'

/**
 * Sets the Instagram + YouTube allowance for one day (Goals tab).
 * Body: `{ date?: "YYYY-MM-DD", minutes: number | null }`; null = normal schedule.
 */
export async function PUT(request: NextRequest) {
  const session = await auth()
  const sessionUserId = getDbUserId(session)
  if (!sessionUserId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }
  try {
    const { status, json } = await handleSetDayLimit(
      resolveSessionsOwnerUserId(sessionUserId),
      body,
      'web'
    )
    return NextResponse.json(json, { status })
  } catch (e) {
    console.error('PUT /api/limits/day', e)
    return NextResponse.json({ error: 'Failed to set day limit' }, { status: 500 })
  }
}
