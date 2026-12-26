package com.saemi.goalswidget

/**
 * Stretches of time that were really observed: each runs from the first to the last sighting.
 *
 * A stretch never extends past its last sighting, so nothing keeps counting when the
 * accessibility service dies, the phone sleeps or the app is killed. (Stretches used to stay
 * open until something closed them. When the service died with YouTube open, the whole rest
 * of the day, sleep included, was counted.)
 */
internal class SeenIntervals(initial: List<Item> = emptyList()) {
    data class Item(val startMs: Long, val lastSeenMs: Long, val tag: String)

    private val list = ArrayList(initial)

    val items: List<Item> get() = list

    /** [tag] is on screen at [now]. Returns true when a new stretch started. */
    fun seen(now: Long, tag: String): Boolean {
        val last = list.lastOrNull()
        if (last != null && now >= last.lastSeenMs && now - last.lastSeenMs <= MAX_GAP_MS) {
            // Also carries the previous stretch up to the moment the tag changed.
            list[list.lastIndex] = last.copy(lastSeenMs = now)
            if (last.tag == tag) return false
        }
        list.add(Item(now, now, tag))
        return true
    }

    fun dropBefore(cutoffMs: Long) {
        while (list.size > 1 && list[0].lastSeenMs < cutoffMs) list.removeAt(0)
    }

    companion object {
        /** Longest silence bridged; the service re-confirms an open target every 45 s. */
        const val MAX_GAP_MS = 100_000L
    }
}
