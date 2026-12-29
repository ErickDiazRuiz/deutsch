package de.erickdiaz.meindeutsch;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import org.json.JSONArray;
import org.json.JSONObject;

/** Avisos con fecha y hora que deja la web: "nv":[{a:"2027-01-12T21:00",t:título,s:texto,r:ruta}]. */
public class Avisos extends BroadcastReceiver {
  static final String FIRE = "de.erickdiaz.meindeutsch.NOCHE";
  private static final int ID = 4;
  private static final long LATE = 3 * 3600000L;

  private static JSONArray list(Context c) {
    try { return new JSONObject(Data.prefs(c).getString("metas", "{}")).getJSONArray("nv"); } catch (Exception e) { return new JSONArray(); }
  }

  private static long at(JSONObject j) {
    try { return LocalDateTime.parse(j.optString("a")).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli(); } catch (Exception e) { return 0; }
  }

  /** Muestra lo que ya tocaba hace poco y no se mostró, y programa el siguiente. */
  static void schedule(Context c) {
    AlarmManager m = c.getSystemService(AlarmManager.class);
    PendingIntent pi = PendingIntent.getBroadcast(c, 19, new Intent(c, Avisos.class).setAction(FIRE), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    m.cancel(pi);
    JSONArray l = list(c);
    long now = System.currentTimeMillis(), last = Data.prefs(c).getLong("nv", 0), next = 0;
    String today = LocalDate.now().toString();
    boolean keep = false;
    for (int i = 0; i < l.length(); i++) {
      JSONObject j = l.optJSONObject(i);
      long t = j == null ? 0 : at(j);
      if (t == 0) continue;
      if (j.optString("a").startsWith(today)) keep = true;
      if (t > now) { if (next == 0 || t < next) next = t; }
      else if (t > last && now - t < LATE && c.getSystemService(NotificationManager.class).areNotificationsEnabled()) {
        Data.prefs(c).edit().putLong("nv", t).commit();
        show(c, j.optString("t"), j.optString("s"), j.optString("r", "metas/#comida"));
        last = t;
        keep = true;
      }
    }
    if (!keep) c.getSystemService(NotificationManager.class).cancel(ID);
    if (next == 0) return;
    try { m.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, pi); }
    catch (SecurityException e) { m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, pi); }
  }

  @Override public void onReceive(Context c, Intent i) { if (FIRE.equals(i.getAction())) schedule(c); }

  static void show(Context c, String t, String s, String r) {
    NotificationManager m = c.getSystemService(NotificationManager.class);
    m.createNotificationChannel(new NotificationChannel("noche", new Data(c).t("Dejar listo la noche anterior", "Vorbereiten am Vorabend"), NotificationManager.IMPORTANCE_HIGH));
    m.notify(ID, new Notification.Builder(c, "noche").setSmallIcon(R.drawable.aviso).setColor(0xffdd9c86).setCategory(Notification.CATEGORY_REMINDER)
        .setContentTitle(t).setContentText(s).setStyle(new Notification.BigTextStyle().bigText(s)).setAutoCancel(true).setContentIntent(Widget.open(c, r, 20)).build());
  }
}
