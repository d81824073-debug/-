package com.aethernote.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;

public class AetherWidgetProvider extends AppWidgetProvider {
    @Override public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        android.content.SharedPreferences prefs = context.getSharedPreferences("aether", Context.MODE_PRIVATE);
        String title = "Твоё пространство идей";
        int count = 0;
        try {
            JSONArray notes = new JSONObject(prefs.getString("notes", "{}")).optJSONArray("notes");
            if (notes != null) {
                count = notes.length();
                if (count > 0) title = notes.getJSONObject(0).optString("title", title);
            }
        } catch (Exception ignored) { }
        for (int id : ids) {
            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.aether_widget);
            views.setTextViewText(R.id.widget_title, title);
            views.setTextViewText(R.id.widget_summary, "Заметок в библиотеке: " + count);
            Intent launch = new Intent(context, MainActivity.class);
            launch.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            PendingIntent pending = PendingIntent.getActivity(context, id, launch, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            views.setOnClickPendingIntent(R.id.widget_action, pending);
            views.setOnClickPendingIntent(R.id.widget_title, pending);
            manager.updateAppWidget(id, views);
        }
    }

    public static void refresh(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, AetherWidgetProvider.class));
        if (ids != null && ids.length > 0) new AetherWidgetProvider().onUpdate(context, manager, ids);
    }
}
