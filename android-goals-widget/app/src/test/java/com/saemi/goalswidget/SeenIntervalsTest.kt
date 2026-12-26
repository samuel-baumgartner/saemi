package com.saemi.goalswidget

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class SeenIntervalsTest {
    private val min = 60_000L

    private fun minutesOf(log: SeenIntervals, tag: String) =
        log.items.filter { it.tag == tag }.sumOf { it.lastSeenMs - it.startMs } / min

    @Test
    fun serviceDyingWithYoutubeOpenDoesNotCountTheRestOfTheDay() {
        // 26 Dec: YouTube open from 03:16, service dead from 03:30, back at 23:09.
        val log = SeenIntervals()
        val start = 196 * min
        for (i in 0..14) log.seen(start + i * min, "on")
        log.seen(1389 * min, "off")
        assertEquals(14, minutesOf(log, "on"))
    }

    @Test
    fun survivesRestartFromStorageWithoutBridgingTheGap() {
        val before = SeenIntervals()
        before.seen(0, "on")
        before.seen(min, "on")
        val after = SeenIntervals(before.items.toList())
        assertTrue(after.seen(600 * min, "on"))
        after.seen(601 * min, "on")
        assertEquals(2, minutesOf(after, "on"))
    }

    @Test
    fun longVideoConfirmedEvery45SecondsCountsInFull() {
        val log = SeenIntervals()
        for (t in 0..(60 * min) step 45_000L) log.seen(t, "on")
        assertEquals(1, log.items.size)
        assertEquals(60, minutesOf(log, "on"))
    }

    @Test
    fun switchingAwayClosesTheStretchAtTheSwitch() {
        val log = SeenIntervals()
        log.seen(0, "on")
        log.seen(min, "off")
        log.seen(30 * min, "off")
        assertEquals(1, minutesOf(log, "on"))
    }

    @Test
    fun clockSetBackStartsANewStretch() {
        val log = SeenIntervals()
        log.seen(100 * min, "on")
        log.seen(50 * min, "on")
        assertEquals(0, minutesOf(log, "on"))
    }

    @Test
    fun chromeUseAfterTheServiceDiedIsNotInstagram() {
        val ig = BrowserSites.INSTAGRAM
        val items = listOf(SeenIntervals.Item(0, 10 * min, ig))
        assertEquals(
            listOf(
                Triple(5 * min, 10 * min, ig),
                Triple(10 * min, 200 * min, BrowserSites.NONE),
            ),
            BrowserSiteLog.split(items, 5 * min, 200 * min),
        )
        assertEquals(
            listOf(Triple(20 * min, 30 * min, BrowserSites.NONE)),
            BrowserSiteLog.split(items, 20 * min, 30 * min),
        )
    }
}
