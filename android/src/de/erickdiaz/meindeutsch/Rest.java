package de.erickdiaz.meindeutsch;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Fin del descanso en el gym: avisa aunque la pantalla esté apagada. Con la app a la vista avisa la propia web. */
public class Rest extends BroadcastReceiver {
  private static final String FIRE = "de.erickdiaz.meindeutsch.DESCANSO", TEST = "de.erickdiaz.meindeutsch.DESCANSO_PRUEBA";
  private static final int ID = 2;

  static void set(Context c, long ms, String text, boolean sound) {
    AlarmManager a = c.getSystemService(AlarmManager.class);
    Intent i = new Intent(c, Rest.class).setAction(FIRE).putExtra("t", text).putExtra("s", sound);
    PendingIntent pi = PendingIntent.getBroadcast(c, 10, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    a.cancel(pi);
    clear(c);
    if (ms <= 0) return;
    long at = System.currentTimeMillis() + Math.min(ms, 3600000L);
    try { a.setAlarmClock(new AlarmManager.AlarmClockInfo(at, open(c)), pi); }
    catch (SecurityException e) { a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi); }
  }

  static void clear(Context c) { c.getSystemService(NotificationManager.class).cancel(ID); }

  private static PendingIntent open(Context c) {
    return PendingIntent.getActivity(c, 11, new Intent(c, MainActivity.class).setAction("ruta.descanso").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
  }

  @Override public void onReceive(Context c, Intent i) {
    if (TEST.equals(i.getAction())) { set(c, 15000, "Prueba", true); return; }
    if (!FIRE.equals(i.getAction()) || MainActivity.visible) return;
    boolean s = i.getBooleanExtra("s", true);
    Data d = new Data(c);
    NotificationManager m = c.getSystemService(NotificationManager.class);
    NotificationChannel ch = new NotificationChannel(s ? "descanso" : "descanso_v", s ? d.t("Fin del descanso", "Ende der Pause") : d.t("Fin del descanso, sin sonido", "Ende der Pause, ohne Ton"), NotificationManager.IMPORTANCE_HIGH);
    ch.enableVibration(true);
    ch.setVibrationPattern(new long[]{0, 300, 150, 300, 150, 300});
    ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
    if (!s) ch.setSound(null, null);
    m.createNotificationChannel(ch);
    m.notify(ID, new Notification.Builder(c, ch.getId()).setSmallIcon(R.drawable.aviso).setColor(0xffd8b46e).setCategory(Notification.CATEGORY_ALARM)
        .setVisibility(Notification.VISIBILITY_PUBLIC).setContentTitle(i.getStringExtra("t")).setContentText(d.t("Terminó el descanso.", "Die Pause ist vorbei."))
        .setAutoCancel(true).setTimeoutAfter(120000).setContentIntent(open(c)).build());
  }
}
