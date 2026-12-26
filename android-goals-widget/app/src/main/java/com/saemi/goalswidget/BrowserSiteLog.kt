package com.saemi.goalswidget

import android.content.Context

/**
 * Which site the browser showed when (written by the accessibility service), so
 * [PhoneUsageTracker] can split browser foreground time into YouTube / Instagram vs other.
 * Only confirmed time carries a site: when the service stops, later browsing is "other"
 * instead of whatever site happened to be open last.
 */
object BrowserSiteLog {
    private const val PREFS = "saemi_browser_sites"
    private const val KEY_LOG = "seen_v2"
    private const val KEEP_MS = 36 * 60 * 60 * 1000L
    private const val PERSIST_EVERY_MS = 10_000L

    private val lock = Any()
    private var cache: SeenIntervals? = null
    private var lastPersistMs = 0L

    private fun load(context: Context): SeenIntervals =
        cache ?: SeenIntervals(SeenIntervalsStore.read(context, PREFS, KEY_LOG)).also { cache = it }

    /** Call on every sighting, also when the site did not change. */
    fun record(context: Context, atMs: Long, site: String) {
        synchronized(lock) {
            val log = load(context)
            val changed = log.seen(atMs, site)
            if (!changed && atMs - lastPersistMs in 0 until PERSIST_EVERY_MS) return
            lastPersistMs = atMs
            log.dropBefore(atMs - KEEP_MS)
            SeenIntervalsStore.write(context, PREFS, KEY_LOG, log.items)
        }
    }

    fun currentSite(context: Context): String =
        synchronized(lock) { load(context).items.lastOrNull()?.tag ?: BrowserSites.NONE }

    /** Splits [startMs, endMs) into consecutive (start, end, site) pieces. */
    fun segments(context: Context, startMs: Long, endMs: Long): List<Triple<Long, Long, String>> =
        split(synchronized(lock) { ArrayList(load(context).items) }, startMs, endMs)

    internal fun split(
        items: List<SeenIntervals.Item>,
        startMs: Long,
        endMs: Long,
    ): List<Triple<Long, Long, String>> {
        val out = ArrayList<Triple<Long, Long, String>>()
        var cursor = startMs
        for (i in items) {
            if (i.tag == BrowserSites.NONE) continue
            val a = maxOf(i.startMs, cursor)
            val b = minOf(i.lastSeenMs, endMs)
            if (b <= a) continue
            if (a > cursor) out.add(Triple(cursor, a, BrowserSites.NONE))
            out.add(Triple(a, b, i.tag))
            cursor = b
        }
        if (endMs > cursor) out.add(Triple(cursor, endMs, BrowserSites.NONE))
        return out
    }
}
