import { NextRequest, NextResponse } from 'next/server'
import { createHash, timingSafeEqual } from 'crypto'
import { handleSetDayLimit } from '@/lib/unproductiveDayLimitRequest'

export const dynamic = 'force-dynamic'

function timingSafeTokenEqual(a: string, b: string): boolean {
  const da = createHash('sha256').update(a, 'utf8').digest()
  const db = createHash('sha256').update(b, 'utf8').digest()
  return timingSafeEqual(da, db)
}

function parseBearerToken(header: string | null): string | null {
  if (!header || !header.startsWith('Bearer ')) return null
  const t = header.slice(7).trim()
  return t.length > 0 ? t : null
}

/**
 * Token-authenticated twin of `PUT /api/limits/day` (phone app, scripts).
 * Body: `{ date?: "YYYY-MM-DD", minutes: number | null }` or `{ hours }`.
 */
export async function PUT(request: NextRequest) {
  const expected = process.env.WIDGET_API_TOKEN?.trim()
  const userId = process.env.WIDGET_USER_ID?.trim()
  if (!expected || !userId) {
    return NextResponse.json(
      { error: 'Widget API is not configured on the server' },
      { status: 503 }
    )
  }
  const provided = parseBearerToken(request.headers.get('authorization'))
  if (!provided || !timingSafeTokenEqual(provided, expected)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }
  try {
    const { status, json } = await handleSetDayLimit(userId, body, 'phone')
    return NextResponse.json(json, { status })
  } catch (e) {
    console.error('PUT /api/widget/limits-day', e)
    return NextResponse.json({ error: 'Failed to set day limit' }, { status: 500 })
  }
}
