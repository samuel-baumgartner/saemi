package com.saemi.goalswidget

import android.content.Context
import org.json.JSONArray

internal object SeenIntervalsStore {
    fun read(context: Context, prefs: String, key: String): List<SeenIntervals.Item> {
        val raw = context.applicationContext
            .getSharedPreferences(prefs, Context.MODE_PRIVATE)
            .getString(key, null) ?: return emptyList()
        return try {
            val arr = JSONArray(raw)
            (0 until arr.length()).map {
                val o = arr.getJSONArray(it)
                SeenIntervals.Item(o.getLong(0), o.getLong(1), o.getString(2))
            }
        } catch (_: Exception) {
            emptyList()
        }
    }

    fun write(context: Context, prefs: String, key: String, items: List<SeenIntervals.Item>) {
        val arr = JSONArray()
        for (i in items) arr.put(JSONArray().put(i.startMs).put(i.lastSeenMs).put(i.tag))
        context.applicationContext
            .getSharedPreferences(prefs, Context.MODE_PRIVATE)
            .edit()
            .putString(key, arr.toString())
            .apply()
    }
}
