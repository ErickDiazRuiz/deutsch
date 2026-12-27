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
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import org.json.JSONArray;
import org.json.JSONObject;

/** Aviso para pesarse, en los días y a la hora elegidos en la web. Calla si ese día ya hay un registro. */
public class Peso extends BroadcastReceiver {
  static final String FIRE = "de.erickdiaz.meindeutsch.PESO";
  private static final int ID = 3;

  private static JSONObject conf(Context c) {
    try { return new JSONObject(Data.prefs(c).getString("metas", "{}")).getJSONObject("av"); } catch (Exception e) { return new JSONObject(); }
  }

  private static boolean done(JSONObject j) { return LocalDate.now().toString().equals(j.optString("u")); }

  static void schedule(Context c) {
    AlarmManager a = c.getSystemService(AlarmManager.class);
    PendingIntent pi = PendingIntent.getBroadcast(c, 17, new Intent(c, Peso.class).setAction(FIRE), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    a.cancel(pi);
    JSONObject j = conf(c);
    if (done(j)) c.getSystemService(NotificationManager.class).cancel(ID);
    JSONArray w = j.optJSONArray("w");
    if (w == null || w.length() == 0) return;
    LocalTime h;
    try { h = LocalTime.parse(j.optString("h", "07:00")); } catch (Exception e) { h = LocalTime.of(7, 0); }
    ZonedDateTime n = ZonedDateTime.now();
    for (int k = 0; k < 8; k++) {
      LocalDate d = n.toLocalDate().plusDays(k);
      ZonedDateTime t = d.atTime(h).atZone(ZoneId.systemDefault());
      boolean on = false;
      for (int i = 0; i < w.length(); i++) if (w.optInt(i) == d.getDayOfWeek().getValue()) on = true;
      if (!on || !t.isAfter(n)) continue;
      long at = t.toInstant().toEpochMilli();
      try { a.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi); }
      catch (SecurityException e) { a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi); }
      return;
    }
  }

  @Override public void onReceive(Context c, Intent i) {
    if (!FIRE.equals(i.getAction())) return;
    JSONObject j = conf(c);
    if (!done(j)) show(c, j.optString("t", "Toca pesarte"), j.optString("s", ""));
    Metas.refresh(c);
    schedule(c);
  }

  static void show(Context c, String t, String s) {
    NotificationManager m = c.getSystemService(NotificationManager.class);
    m.createNotificationChannel(new NotificationChannel("peso", new Data(c).t("Recordatorio de peso", "Erinnerung ans Wiegen"), NotificationManager.IMPORTANCE_HIGH));
    m.notify(ID, new Notification.Builder(c, "peso").setSmallIcon(R.drawable.aviso).setColor(0xffb39cd4).setCategory(Notification.CATEGORY_REMINDER)
        .setContentTitle(t).setContentText(s).setAutoCancel(true).setContentIntent(Widget.open(c, "metas/#peso-registrar", 18)).build());
  }
}
