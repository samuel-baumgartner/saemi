package com.saemi.goalswidget

import android.content.Context
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import java.util.TimeZone
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean

object LimitStatusCache {
    @Volatile private var lastFetchedAtMs: Long = 0L
    @Volatile private var lastKnownOverLimit: Boolean = false
    @Volatile private var lastKnownDate: String = ""

    /** Today's allowance as the server last reported it (kept across restarts, see [saved]). */
    private data class Allowance(
        val date: String,
        val limitMinutes: Int,
        val extraMinutes: Int,
        val dayLimitMinutes: Int?,
    )

    @Volatile private var allowance: Allowance? = null

    private const val PREFS = "saemi_limit_status"
    private const val PREFETCH_MIN_INTERVAL_MS = 120_000L
    private const val BLOCKER_CACHE_MS = 30_000L
    private const val BLOCKER_SYNC_INTERVAL_MS = 60_000L

    private val dayFmt = SimpleDateFormat("yyyy-MM-dd", Locale.US).apply {
        timeZone = TimeZone.getDefault()
    }

    private val refreshing = AtomicBoolean(false)
    private val io = Executors.newSingleThreadExecutor()

    /**
     * For the accessibility blocker (background thread only). Uploads fresh phone usage,
     * asks the server (phone + laptop combined), and falls back to phone-only minutes offline.
     */
    fun isOverLimitForBlocker(context: Context): Boolean {
        val app = context.applicationContext
        if (!WidgetPrefs.isConfigured(app)) return false
        val now = System.currentTimeMillis()
        val today = dayFmt.format(Date(now))
        if (lastKnownDate.isNotEmpty() && lastKnownDate != today) {
            lastKnownOverLimit = false
            lastKnownDate = ""
            lastFetchedAtMs = 0L
        }
        val cacheFresh = lastKnownDate == today && now - lastFetchedAtMs < BLOCKER_CACHE_MS
        if (cacheFresh && lastKnownOverLimit) return true
        if (!cacheFresh) {
            try {
                PhoneSync.syncTodayIfDue(app, BLOCKER_SYNC_INTERVAL_MS)
            } catch (_: Exception) {
            }
            val result = LimitStatusApi.fetchStatus(
                WidgetPrefs.getBaseUrl(app),
                WidgetPrefs.getToken(app),
                fresh = true,
            )
            if (result.isSuccess) {
                applyFetchResult(app, result)
            } else {
                // Keep the last good answer. A failed refresh used to clear "over limit"
                // and leave YouTube open while the server was unreachable.
                lastFetchedAtMs = now
            }
        }
        val localOver = PhoneUsageTracker.unproductiveMinutesToday(app) >= thresholdMinutes(app, now)
        if (localOver) {
            lastKnownOverLimit = true
            lastKnownDate = today
        }
        return (lastKnownDate == today && lastKnownOverLimit) || localOver
    }

    /** Called from widget refresh so limit state stays aligned with the server without opening YouTube. */
    fun prefetch(context: Context) {
        val app = context.applicationContext
        if (!WidgetPrefs.isConfigured(app)) return
        if (System.currentTimeMillis() - lastFetchedAtMs < PREFETCH_MIN_INTERVAL_MS) return
        io.execute {
            if (!refreshing.compareAndSet(false, true)) return@execute
            try {
                applyFetchResult(
                    app,
                    LimitStatusApi.fetchStatus(
                        WidgetPrefs.getBaseUrl(app),
                        WidgetPrefs.getToken(app),
                    ),
                )
            } finally {
                refreshing.set(false)
            }
        }
    }

    /** Adopts the status returned after claiming extra time, so the blocker lets you through at once. */
    fun applyClaimedStatus(context: Context, status: LimitStatus) {
        applyFetchResult(context.applicationContext, Result.success(status))
    }

    /**
     * Phone-only threshold for the local check. It used to be a hardcoded 30 / 75 / 120 min,
     * so a bigger allowance set for the day (e.g. 6 h) was ignored and the phone blocked at
     * 2 h anyway. Now it is the server's allowance; the built-in schedule is only used when
     * the server has not answered today, or for slices that unlocked since the last answer.
     */
    private fun thresholdMinutes(context: Context, now: Long): Int {
        val today = dayFmt.format(Date(now))
        val scheduled = scheduledMinutes(now)
        val a = saved(context)?.takeIf { it.date == today } ?: return scheduled
        val extra = a.extraMinutes.coerceAtLeast(0)
        a.dayLimitMinutes?.let { return it + extra }
        return maxOf(a.limitMinutes, scheduled + extra)
    }

    /** Built-in schedule, same as the server's: 30 min from midnight, +45 at 12:00, +45 at 19:00. */
    private fun scheduledMinutes(now: Long): Int {
        val cal = Calendar.getInstance()
        cal.timeInMillis = now
        return when {
            cal.get(Calendar.HOUR_OF_DAY) >= 19 -> 120
            cal.get(Calendar.HOUR_OF_DAY) >= 12 -> 75
            else -> 30
        }
    }

    private fun applyFetchResult(context: Context, result: Result<LimitStatus>) {
        val s = result.getOrNull() ?: return
        lastKnownOverLimit = s.isOverLimit
        lastKnownDate = s.date
        lastFetchedAtMs = System.currentTimeMillis()
        val a = Allowance(
            date = s.date,
            limitMinutes = s.limitMinutes,
            extraMinutes = s.extraMinutes.coerceAtLeast(0),
            dayLimitMinutes = s.dayLimitMinutes,
        )
        allowance = a
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
            .putString("date", a.date)
            .putInt("limit", a.limitMinutes)
            .putInt("extra", a.extraMinutes)
            .putInt("dayLimit", a.dayLimitMinutes ?: -1)
            .apply()
    }

    private fun saved(context: Context): Allowance? {
        allowance?.let { return it }
        val p = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val date = p.getString("date", null) ?: return null
        val a = Allowance(
            date = date,
            limitMinutes = p.getInt("limit", 0),
            extraMinutes = p.getInt("extra", 0),
            dayLimitMinutes = p.getInt("dayLimit", -1).takeIf { it >= 0 },
        )
        allowance = a
        return a
    }
}
