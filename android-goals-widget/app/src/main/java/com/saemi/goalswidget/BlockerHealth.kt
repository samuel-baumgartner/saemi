package com.saemi.goalswidget

import android.app.ActivityManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Process
import android.os.SystemClock
import android.provider.Settings
import android.util.Log
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Notices when Android has stopped the accessibility service. Its switch in Settings can
 * still be on then, but nothing gets blocked. Checked on every background refresh: tries to
 * get the service restarted, and shows a notification while it stays down.
 */
object BlockerHealth {
    enum class Status { Ok, Off, NotRunning }

    private const val TAG = "BlockerHealth"
    private const val PREFS = "saemi_blocker_health"
    private const val KEY_WAS_ON = "was_on"
    private const val KEY_LAST_DOWN = "last_down"
    private const val CHANNEL_ID = "blocker_health"
    private const val NOTIFICATION_ID = 7301
    private const val STARTUP_GRACE_MS = 60_000L
    private const val DEAF_AFTER_MS = 60_000L
    private const val REPEAT_ALERT_MS = 30 * 60_000L

    @Volatile private var connectedAtMs = 0L
    @Volatile private var lastEventAtMs = 0L
    @Volatile private var lastAlertAtMs = 0L

    fun onConnected(context: Context) {
        val now = System.currentTimeMillis()
        connectedAtMs = now
        lastEventAtMs = now
        lastAlertAtMs = 0L
        prefs(context).edit().putBoolean(KEY_WAS_ON, true).apply()
        context.getSystemService(NotificationManager::class.java).cancel(NOTIFICATION_ID)
    }

    fun onEvent() {
        lastEventAtMs = System.currentTimeMillis()
    }

    fun onDisconnected() {
        connectedAtMs = 0L
    }

    fun isEnabledInSettings(context: Context): Boolean {
        val enabled = Settings.Secure.getString(
            context.contentResolver,
            Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES,
        ) ?: return false
        val me = ComponentName(context, UnproductiveAccessibilityService::class.java)
        return enabled.split(':').any { ComponentName.unflattenFromString(it) == me }
    }

    /** Cheap: usable from the UI thread. */
    fun status(context: Context): Status = when {
        !isEnabledInSettings(context) -> Status.Off
        connectedAtMs != 0L -> Status.Ok
        // Android connects the service shortly after the process starts.
        SystemClock.elapsedRealtime() - Process.getStartElapsedRealtime() < STARTUP_GRACE_MS -> Status.Ok
        else -> Status.NotRunning
    }

    /** Background thread only (reads usage events). */
    fun check(context: Context) {
        val app = context.applicationContext
        if (!WidgetPrefs.isConfigured(app)) return
        var status = status(app)
        if (status == Status.Ok && connectedAtMs != 0L && isDeaf(app)) status = Status.NotRunning
        if (status == Status.Ok) return
        // Never switched on: that is a choice, not a failure.
        if (!prefs(app).getBoolean(KEY_WAS_ON, false)) return

        val now = System.currentTimeMillis()
        if (status == Status.NotRunning) {
            val note = SimpleDateFormat("MMM d HH:mm", Locale.US).format(Date(now)) + lastExit(app)
            Log.w(TAG, "blocker enabled but not running: $note")
            prefs(app).edit().putString(KEY_LAST_DOWN, note).apply()
            askSystemToRebind(app)
        }
        if (now - lastAlertAtMs < REPEAT_ALERT_MS) return
        lastAlertAtMs = now
        alert(app, status)
    }

    /** When the blocker was last found dead, and why Android last ended the app. */
    fun lastDown(context: Context): String? = prefs(context).getString(KEY_LAST_DOWN, null)

    /** Connected, but apps were opened since without the service hearing about it. */
    private fun isDeaf(context: Context): Boolean {
        val lastOpened = PhoneUsageTracker.lastOtherAppOpenedMs(context, connectedAtMs) ?: return false
        return lastOpened - lastEventAtMs > DEAF_AFTER_MS
    }

    /**
     * Any change to this package makes Android go through the enabled accessibility services
     * again and connect missing ones. The toggled component exists only for this.
     */
    private fun askSystemToRebind(context: Context) {
        try {
            val pm = context.packageManager
            val poke = ComponentName(context, RebindPokeReceiver::class.java)
            val on = pm.getComponentEnabledSetting(poke) ==
                PackageManager.COMPONENT_ENABLED_STATE_ENABLED
            pm.setComponentEnabledSetting(
                poke,
                if (on) {
                    PackageManager.COMPONENT_ENABLED_STATE_DISABLED
                } else {
                    PackageManager.COMPONENT_ENABLED_STATE_ENABLED
                },
                PackageManager.DONT_KILL_APP,
            )
        } catch (e: Exception) {
            Log.w(TAG, "rebind request failed", e)
        }
    }

    private fun lastExit(context: Context): String {
        if (Build.VERSION.SDK_INT < 30) return ""
        return try {
            val e = context.getSystemService(ActivityManager::class.java)
                .getHistoricalProcessExitReasons(context.packageName, 0, 1)
                .firstOrNull() ?: return ""
            val at = SimpleDateFormat("MMM d HH:mm", Locale.US).format(Date(e.timestamp))
            " (last exit $at, reason ${e.reason}: ${e.description ?: "-"})"
        } catch (_: Exception) {
            ""
        }
    }

    private fun alert(context: Context, status: Status) {
        if (!UniReminders.canNotify(context)) return
        val nm = context.getSystemService(NotificationManager::class.java)
        nm.createNotificationChannel(
            NotificationChannel(
                CHANNEL_ID,
                context.getString(R.string.blocker_health_channel),
                NotificationManager.IMPORTANCE_HIGH,
            ),
        )
        val open = PendingIntent.getActivity(
            context,
            NOTIFICATION_ID,
            Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        val text = context.getString(
            if (status == Status.Off) R.string.blocker_health_off else R.string.blocker_health_dead,
        )
        nm.notify(
            NOTIFICATION_ID,
            Notification.Builder(context, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_stat_uni)
                .setContentTitle(context.getString(R.string.blocker_health_title))
                .setContentText(text)
                .setStyle(Notification.BigTextStyle().bigText(text))
                .setContentIntent(open)
                .setOngoing(true)
                .build(),
        )
    }

    private fun prefs(context: Context) =
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
}
