package com.saemi.goalswidget

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class LimitBlockTest {
    @Test
    fun freshServerAllowanceBeatsTheHigherPhoneTotal() {
        assertFalse(
            shouldBlockForLimit(
                serverAnswerFresh = true,
                serverOverLimit = false,
                localMinutes = 106,
                allowanceMinutes = 105,
            ),
        )
    }

    @Test
    fun freshServerOverLimitStillBlocks() {
        assertTrue(
            shouldBlockForLimit(
                serverAnswerFresh = true,
                serverOverLimit = true,
                localMinutes = 10,
                allowanceMinutes = 105,
            ),
        )
    }

    @Test
    fun offlinePhoneTotalStillBlocksWhenTheServerCannotBeReached() {
        assertTrue(
            shouldBlockForLimit(
                serverAnswerFresh = false,
                serverOverLimit = false,
                localMinutes = 106,
                allowanceMinutes = 105,
            ),
        )
    }

    @Test
    fun shortVisitsFloorToTheSameMinutesAsTheServer() {
        val sessions = listOf(
            PhoneSession("Not productive", 0L, 90_000L, "2026-11-14"),
            PhoneSession("Not productive", 90_000L, 110_000L, "2026-11-14"),
            PhoneSession("Other", 0L, 600_000L, "2026-11-14"),
        )
        assertEquals(1, PhoneUsageTracker.flooredUnproductiveMinutes(sessions))
    }
}
