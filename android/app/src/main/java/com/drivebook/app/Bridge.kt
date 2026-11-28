package com.drivebook.app

import android.content.Context
import android.webkit.JavascriptInterface
import java.io.File

/** Methods the web app calls as window.DBNative.xxx() */
class Bridge(private val act: MainActivity) {
    private val ctx: Context get() = act.applicationContext

    /** Keeps a copy of all data outside the WebView, so it can be recovered if WebView storage is lost. */
    @JavascriptInterface fun mirror(json: String) {
        runCatching {
            val f = File(ctx.filesDir, "data.json"); val tmp = File(ctx.filesDir, "data.json.tmp")
            tmp.writeText(json); tmp.renameTo(f)
        }
    }
    @JavascriptInterface fun restore(): String = runCatching { File(ctx.filesDir, "data.json").readText() }.getOrDefault("")

    @JavascriptInterface fun saveFile(name: String, mime: String, text: String) = act.saveAs(name, mime, text)

    @JavascriptInterface fun setReminder(on: Boolean, h: Int, m: Int) {
        Reminder.save(ctx, on, h, m)
        if (on) act.askNotifications()
    }

    @JavascriptInterface fun setAlerts(json: String) = LimitAlerts.save(ctx, json)
    @JavascriptInterface fun askNotifications() = act.askNotifications()

    @JavascriptInterface fun widget(json: String) {
        ctx.getSharedPreferences("widget", Context.MODE_PRIVATE).edit().putString("data", json).apply()
        SummaryWidget.refresh(ctx)
    }

    @JavascriptInterface fun version(): String = Updater.versionName(ctx)
    @JavascriptInterface fun checkUpdate(manual: Boolean) = Updater.check(ctx, manual)
    @JavascriptInterface fun updateAction(a: String) {
        when (a) {
            "download" -> Updater.download(ctx)
            "later" -> Updater.later(ctx)
            "permission" -> Updater.openPermission(ctx)
        }
    }
}
