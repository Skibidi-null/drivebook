package com.drivebook.app

import android.Manifest
import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import org.json.JSONArray

/** 12-hour driving limit warnings, scheduled from the web app (1 h left, 30 min left, limit, rest done). */
object LimitAlerts {
    private const val CH = "limit"
    private const val BASE = 6000
    private const val MAX = 6
    private fun prefs(ctx: Context) = ctx.getSharedPreferences("limit", Context.MODE_PRIVATE)

    private fun pi(ctx: Context, i: Int, title: String = "", body: String = "") = PendingIntent.getBroadcast(ctx, BASE + i,
        Intent(ctx, LimitReceiver::class.java).setPackage(ctx.packageName).putExtra("title", title).putExtra("body", body).putExtra("i", i),
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)

    fun save(ctx: Context, json: String) { prefs(ctx).edit().putString("list", json).apply(); schedule(ctx) }

    fun schedule(ctx: Context) {
        val am = ctx.getSystemService(AlarmManager::class.java) ?: return
        for (i in 0 until MAX) am.cancel(pi(ctx, i))
        val arr = runCatching { JSONArray(prefs(ctx).getString("list", "[]")) }.getOrDefault(JSONArray())
        val now = System.currentTimeMillis()
        for (i in 0 until minOf(arr.length(), MAX)) {
            val o = arr.getJSONObject(i)
            val at = o.optLong("at")
            if (at <= now) continue
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi(ctx, i, o.optString("title"), o.optString("body")))
        }
    }

    fun show(ctx: Context, i: Int, title: String, body: String) {
        if (Build.VERSION.SDK_INT >= 33 && ContextCompat.checkSelfPermission(ctx, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return
        val nm = ctx.getSystemService(NotificationManager::class.java)
        nm.createNotificationChannel(NotificationChannel(CH, "Driving hours limit", NotificationManager.IMPORTANCE_HIGH).apply { enableVibration(true) })
        val open = PendingIntent.getActivity(ctx, 6100, Intent(ctx, MainActivity::class.java).putExtra("open", "home")
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        val n = NotificationCompat.Builder(ctx, CH)
            .setSmallIcon(R.drawable.ic_notif).setColor(0xFF2FD47E.toInt())
            .setContentTitle(title).setContentText(body).setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_HIGH).setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setContentIntent(open).setAutoCancel(true).build()
        runCatching { NotificationManagerCompat.from(ctx).notify(6200 + i, n) }
    }
}

class LimitReceiver : BroadcastReceiver() {
    override fun onReceive(ctx: Context, intent: Intent) =
        LimitAlerts.show(ctx, intent.getIntExtra("i", 0), intent.getStringExtra("title") ?: "DriveBook", intent.getStringExtra("body") ?: "")
}
