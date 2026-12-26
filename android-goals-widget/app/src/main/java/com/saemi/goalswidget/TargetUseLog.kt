package com.saemi.goalswidget

import android.content.Context
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import java.util.TimeZone

/**
 * Foreground stretches of YouTube / Instagram seen by the accessibility service.
 * Usage-stats events can come back empty after an OS update; this still lets the
 * blocker count the time it actually watched.
 */
object TargetUseLog {
    private const val PREFS = "saemi_target_use"
    /** New key: old entries could span hours in which nothing was watched. */
    private const val KEY = "seen_v2"
    private const val KEEP_MS = 36 * 60 * 60 * 1000L
    private const val PERSIST_EVERY_MS = 10_000L

    private const val ON = "on"
    private const val OFF = "off"

    private data class Seg(val startMs: Long, val endMs: Long)

    private val lock = Any()
    private var cache: SeenIntervals? = null
    private var lastPersistMs = 0L
    private val dayFmt = SimpleDateFormat("yyyy-MM-dd", Locale.US).apply {
        timeZone = TimeZone.getDefault()
    }

    /** Call on every sighting, not only on changes: only confirmed time counts. */
    fun note(context: Context, onTarget: Boolean, now: Long = System.currentTimeMillis()) {
        synchronized(lock) {
            val log = load(context)
            val changed = log.seen(now, if (onTarget) ON else OFF)
            // While on a target, save often so a killed process loses only seconds.
            if (!changed && (!onTarget || now - lastPersistMs in 0 until PERSIST_EVERY_MS)) return
            lastPersistMs = now
            log.dropBefore(now - KEEP_MS)
            persist(context, log)
        }
    }

    fun minutesToday(context: Context, now: Long = System.currentTimeMillis()): Int {
        val start = startOfTodayMs(now)
        var ms = 0L
        for (seg in snapshot(context)) {
            val a = maxOf(seg.startMs, start)
            val b = minOf(seg.endMs, now)
            if (b > a) ms += b - a
        }
        return (ms / 60_000L).toInt()
    }

    /** Parts of today's log that usage-stats sessions did not already label unproductive. */
    fun extraSessions(
        context: Context,
        existing: List<PhoneSession>,
        now: Long = System.currentTimeMillis(),
    ): List<PhoneSession> {
        val start = startOfTodayMs(now)
        val label = PhoneCategory.Unproductive.activityLabel
        val blocks = existing.filter { it.activity == label }.map { it.startMs to it.endMs }
        val out = ArrayList<PhoneSession>()
        for (seg in snapshot(context)) {
            val a = maxOf(seg.startMs, start)
            val b = minOf(seg.endMs, now)
            if (b <= a) continue
            for ((s, e) in subtract(a, b, blocks)) {
                if (e - s < 15_000L) continue
                out.add(
                    PhoneSession(
                        activity = label,
                        startMs = s,
                        endMs = e,
                        date = dayFmt.format(Date(s)),
                    ),
                )
            }
        }
        return out
    }

    private fun subtract(start: Long, end: Long, blocks: List<Pair<Long, Long>>): List<Pair<Long, Long>> {
        var cur = start
        val out = ArrayList<Pair<Long, Long>>()
        val sorted = blocks.filter { it.second > it.first }.sortedBy { it.first }
        for ((bs, be) in sorted) {
            if (be <= cur) continue
            if (bs >= end) break
            if (bs > cur) out.add(cur to minOf(bs, end))
            cur = maxOf(cur, be)
            if (cur >= end) break
        }
        if (cur < end) out.add(cur to end)
        return out
    }

    private fun snapshot(context: Context): List<Seg> = synchronized(lock) {
        load(context).items.filter { it.tag == ON }.map { Seg(it.startMs, it.lastSeenMs) }
    }

    private fun load(context: Context): SeenIntervals =
        cache ?: SeenIntervals(SeenIntervalsStore.read(context, PREFS, KEY)).also { cache = it }

    private fun persist(context: Context, log: SeenIntervals) =
        SeenIntervalsStore.write(context, PREFS, KEY, log.items)

    private fun startOfTodayMs(now: Long): Long {
        val cal = Calendar.getInstance()
        cal.timeInMillis = now
        cal.set(Calendar.HOUR_OF_DAY, 0)
        cal.set(Calendar.MINUTE, 0)
        cal.set(Calendar.SECOND, 0)
        cal.set(Calendar.MILLISECOND, 0)
        return cal.timeInMillis
    }
}
