package de.erickdiaz.meindeutsch;

import android.content.Context;
import android.content.SharedPreferences;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

/** Resumen del progreso que la web deja a la app para el widget y el recordatorio. */
final class Data {
  final JSONObject j;
  final boolean de;
  private final Set<String> days = new HashSet<>();

  static SharedPreferences prefs(Context c) { return c.getSharedPreferences("datos", Context.MODE_PRIVATE); }

  Data(Context c) {
    JSONObject o;
    try { o = new JSONObject(prefs(c).getString("resumen", "{}")); } catch (Exception e) { o = new JSONObject(); }
    j = o;
    de = "de".equals(j.optString("lang"));
    JSONArray d = j.optJSONArray("days");
    if (d != null) for (int i = 0; i < d.length(); i++) days.add(d.optString(i));
  }

  boolean practicedToday() { return days.contains(LocalDate.now().toString()); }

  int streak() {
    LocalDate d = LocalDate.now();
    if (!days.contains(d.toString())) d = d.minusDays(1);
    int n = 0;
    while (days.contains(d.toString())) { n++; d = d.minusDays(1); }
    return n;
  }

  int due() {
    JSONArray a = j.optJSONArray("due");
    int n = 0;
    long now = System.currentTimeMillis();
    if (a != null) for (int i = 0; i < a.length(); i++) if (a.optLong(i, Long.MAX_VALUE) <= now) n++;
    return n;
  }

  String t(String es, String deu) { return de ? deu : es; }
}
