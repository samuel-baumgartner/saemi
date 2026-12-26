package com.saemi.goalswidget

import android.appwidget.AppWidgetManager
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent

class AutoRefreshReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        if (intent?.action != ACTION_TICK) return

        val mgr = AppWidgetManager.getInstance(context)
        val goalIds = mgr.getAppWidgetIds(ComponentName(context, GoalsWidgetProvider::class.java))

        if (goalIds.isNotEmpty()) {
            GoalsWidgetProvider.refreshData(context, mgr, goalIds)
        }
        UniWidgetProvider.refresh(context, force = false)

        val pending = goAsync()
        Thread {
            try {
                BlockerHealth.check(context)
            } catch (_: Exception) {
            } finally {
                pending.finish()
            }
        }.start()
    }

    companion object {
        const val ACTION_TICK = "com.saemi.goalswidget.ACTION_AUTO_REFRESH_TICK"
    }
}

