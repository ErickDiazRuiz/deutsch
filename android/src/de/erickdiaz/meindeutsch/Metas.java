package de.erickdiaz.meindeutsch;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/** Widget del resumen. La web deja listos varios días; aquí se elige el de hoy, así cambia solo a medianoche. */
public class Metas extends AppWidgetProvider {
  static void refresh(Context c) {
    AppWidgetManager m = AppWidgetManager.getInstance(c);
    draw(c, m, m.getAppWidgetIds(new ComponentName(c, Metas.class)));
  }

  @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { draw(c, m, ids); }
  @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { draw(c, m, new int[]{id}); }

  private static void draw(Context c, AppWidgetManager m, int[] ids) {
    for (int id : ids) m.updateAppWidget(id, view(c, m.getAppWidgetOptions(id).getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0)));
  }

  private static int icon(String k) {
    switch (k) {
      case "wallet": return R.drawable.i_dinero;
      case "dumbbell": return R.drawable.i_gym;
      case "footprints": return R.drawable.i_correr;
      case "shopping-cart": return R.drawable.i_compras;
      case "credit-card": return R.drawable.i_deuda;
      case "scale": return R.drawable.i_peso;
      case "bell": return R.drawable.i_aviso;
      case "graduation-cap": return R.drawable.i_estudios;
      case "calendar-days": return R.drawable.i_fecha;
      case "check": return R.drawable.i_listo;
      default: return R.drawable.i_comida;
    }
  }

  private static RemoteViews row(Context c, String ic, String col, String t, String s) {
    RemoteViews r = new RemoteViews(c.getPackageName(), R.layout.fila);
    int k;
    try { k = Color.parseColor(col); } catch (Exception e) { k = 0xff93bd97; }
    r.setInt(R.id.ficha, "setColorFilter", k);
    r.setImageViewResource(R.id.icono, icon(ic));
    r.setTextViewText(R.id.titulo, t);
    r.setTextViewText(R.id.detalle, s);
    r.setViewVisibility(R.id.detalle, s.isEmpty() ? View.GONE : View.VISIBLE);
    return r;
  }

  private static RemoteViews view(Context c, int h) {
    RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.metas);
    JSONObject j, d = null;
    try { j = new JSONObject(Data.prefs(c).getString("metas", "{}")); } catch (Exception e) { j = new JSONObject(); }
    boolean de = "de".equals(j.optString("lang"));
    LocalDate n = LocalDate.now();
    JSONArray ds = j.optJSONArray("days");
    if (ds != null) for (int i = 0; i < ds.length(); i++) { JSONObject x = ds.optJSONObject(i); if (x != null && n.toString().equals(x.optString("d"))) d = x; }
    String f = n.format(DateTimeFormatter.ofPattern(de ? "EEEE, d. MMM" : "EEEE d 'de' MMM", de ? Locale.GERMANY : new Locale("es", "ES")));
    v.setTextViewText(R.id.fecha, f.substring(0, 1).toUpperCase() + f.substring(1));
    JSONArray it = d == null ? new JSONArray() : d.optJSONArray("it");
    if (it == null) it = new JSONArray();
    List<JSONArray> l = new ArrayList<>();
    int done = 0;
    for (int i = 0; i < it.length(); i++) { JSONArray x = it.optJSONArray(i); if (x == null) continue; if (x.optInt(5) == 1) done++; else l.add(x); }
    int all = done + l.size();
    v.setTextViewText(R.id.sub, d == null ? "" : d.optString("s"));
    v.setViewVisibility(R.id.sub, d == null || d.optString("s").isEmpty() ? View.GONE : View.VISIBLE);
    v.setTextViewText(R.id.cuenta, all == 0 ? "" : done + (de ? " von " : " de ") + all);
    v.setProgressBar(R.id.avance, 100, all == 0 ? 0 : done * 100 / all, false);
    if (h <= 0) h = 300;
    boolean b = h >= 200; // en un widget bajito mandan los pendientes
    v.setViewVisibility(R.id.botones, b ? View.VISIBLE : View.GONE);
    int fit = Math.max(1, (h - 32 - 60 - (b ? 52 : 0)) / 44);
    v.removeAllViews(R.id.filas);
    if (d == null) v.addView(R.id.filas, row(c, "calendar-days", "#8fa9d8", de ? "App öffnen" : "Abre la app", de ? "Dann erscheint hier dein Tag" : "Así aparece aquí tu día"));
    else if (l.isEmpty()) v.addView(R.id.filas, row(c, "check", "#93bd97", all > 0 ? de ? "Alles erledigt" : "Todo listo por hoy" : de ? "Heute steht nichts an" : "Nada pendiente hoy", ""));
    else {
      int show = l.size() <= fit ? l.size() : Math.max(1, fit), more = l.size() - show;
      for (int i = 0; i < show; i++) {
        JSONArray x = l.get(i);
        String s = x.optString(3);
        RemoteViews r = row(c, x.optString(0), x.optString(1), x.optString(2), s);
        r.setOnClickPendingIntent(R.id.fila, Widget.open(c, "metas/#" + x.optString(4), 20 + i));
        v.addView(R.id.filas, r);
      }
      if (more > 0) {
        String s = d.optString("s"), t = de ? "noch " + more + " weitere" : more + " más en la app";
        v.setTextViewText(R.id.sub, s.isEmpty() ? t : s + " · " + t);
        v.setViewVisibility(R.id.sub, View.VISIBLE);
      }
    }
    v.setOnClickPendingIntent(R.id.raiz, Widget.open(c, "metas/#inicio", 12));
    v.setOnClickPendingIntent(R.id.b1, Widget.open(c, "metas/#boleta", 13));
    v.setOnClickPendingIntent(R.id.b2, Widget.open(c, "metas/#comida", 14));
    v.setOnClickPendingIntent(R.id.b3, Widget.open(c, "metas/#gym", 15));
    v.setOnClickPendingIntent(R.id.b4, Widget.open(c, "metas/#correr", 16));
    return v;
  }
}
