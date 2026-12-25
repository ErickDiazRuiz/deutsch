package de.erickdiaz.meindeutsch;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.view.View;
import android.widget.RemoteViews;
import java.time.LocalDate;
import org.json.JSONArray;

public class Widget extends AppWidgetProvider {
  private static final String NEXT = "de.erickdiaz.meindeutsch.OTRA";

  static void refresh(Context c) {
    AppWidgetManager m = AppWidgetManager.getInstance(c);
    int[] ids = m.getAppWidgetIds(new ComponentName(c, Widget.class));
    if (ids.length > 0) m.updateAppWidget(ids, view(c));
  }

  @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { m.updateAppWidget(ids, view(c)); }

  @Override public void onReceive(Context c, Intent i) {
    if (NEXT.equals(i.getAction())) {
      int n = Data.prefs(c).getInt("salto", 0);
      Data.prefs(c).edit().putInt("salto", n + 1).apply();
      refresh(c);
    } else super.onReceive(c, i);
  }

  private static int color(Data d, String k, String def) {
    try { return Color.parseColor(d.j.optString(k, def)); } catch (Exception e) { return Color.parseColor(def); }
  }

  private static PendingIntent open(Context c, String route, int code) {
    Intent i = new Intent(c, MainActivity.class).setAction("ruta." + route).putExtra("ruta", route).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
    return PendingIntent.getActivity(c, code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
  }

  private static RemoteViews view(Context c) {
    Data d = new Data(c);
    RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
    v.setInt(R.id.fondo, "setColorFilter", color(d, "bg", "#161d2c"));
    v.setInt(R.id.irfondo, "setColorFilter", color(d, "acc", "#8fa9d8"));
    JSONArray w = d.j.optJSONArray("words");
    if (w != null && w.length() > 0) {
      int i = (int) ((LocalDate.now().toEpochDay() * 7 + Data.prefs(c).getInt("salto", 0)) % w.length());
      JSONArray p = w.optJSONArray(i);
      v.setTextViewText(R.id.de, p == null ? "" : p.optString(0));
      v.setTextViewText(R.id.es, p == null ? "" : p.optString(1));
      v.setViewVisibility(R.id.otra, View.VISIBLE);
      int s = d.streak(), n = d.due();
      v.setTextViewText(R.id.estado, d.t("Racha: " + s, "Serie: " + s) + "\n" + d.t("Tarjetas: " + n, "Karten: " + n));
    } else {
      v.setTextViewText(R.id.de, "Mein Deutsch");
      v.setTextViewText(R.id.es, "Abre la app para empezar");
      v.setViewVisibility(R.id.otra, View.GONE);
      v.setTextViewText(R.id.estado, "");
    }
    v.setTextViewText(R.id.irtexto, d.t("Practicar", "Üben"));
    v.setOnClickPendingIntent(R.id.ir, open(c, "sesion", 1));
    v.setOnClickPendingIntent(R.id.palabra, open(c, "tarjetas", 2));
    v.setOnClickPendingIntent(R.id.raiz, open(c, "", 3));
    v.setOnClickPendingIntent(R.id.otra, PendingIntent.getBroadcast(c, 4, new Intent(c, Widget.class).setAction(NEXT), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    return v;
  }
}
