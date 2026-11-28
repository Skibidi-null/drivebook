package com.drivebook.app

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import org.json.JSONObject

/** Home screen widget: today, this week, this month and month-end estimate. */
class SummaryWidget : AppWidgetProvider() {
    override fun onUpdate(ctx: Context, mgr: AppWidgetManager, ids: IntArray) = draw(ctx, mgr, ids)

    companion object {
        fun refresh(ctx: Context) {
            val mgr = AppWidgetManager.getInstance(ctx)
            val ids = mgr.getAppWidgetIds(ComponentName(ctx, SummaryWidget::class.java))
            if (ids.isNotEmpty()) draw(ctx, mgr, ids)
        }
        private fun open(ctx: Context, code: Int, what: String) = PendingIntent.getActivity(ctx, code,
            Intent(ctx, MainActivity::class.java).putExtra("open", what).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)

        fun draw(ctx: Context, mgr: AppWidgetManager, ids: IntArray) {
            val o = runCatching { JSONObject(ctx.getSharedPreferences("widget", Context.MODE_PRIVATE).getString("data", "{}") ?: "{}") }.getOrDefault(JSONObject())
            for (id in ids) {
                val v = RemoteViews(ctx.packageName, R.layout.widget)
                v.setTextViewText(R.id.w_today, o.optString("today", "-"))
                v.setTextViewText(R.id.w_week, o.optString("week", "-"))
                v.setTextViewText(R.id.w_month, o.optString("month", "-"))
                v.setTextViewText(R.id.w_est, o.optString("est", "-"))
                v.setOnClickPendingIntent(R.id.w_root, open(ctx, 5100, "home"))
                v.setOnClickPendingIntent(R.id.w_add, open(ctx, 5101, "addInc"))
                v.setOnClickPendingIntent(R.id.w_fuel, open(ctx, 5102, "addFuel"))
                mgr.updateAppWidget(id, v)
            }
        }
    }
}
