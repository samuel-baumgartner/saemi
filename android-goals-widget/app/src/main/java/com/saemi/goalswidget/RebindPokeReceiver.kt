package com.saemi.goalswidget

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** Receives nothing; [BlockerHealth] switches it on and off to get the blocker reconnected. */
class RebindPokeReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) = Unit
}
