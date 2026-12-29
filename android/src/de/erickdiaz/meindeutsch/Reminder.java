package de.erickdiaz.meindeutsch;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import java.util.Calendar;

/** Un aviso al día, y solo si ese día aún no se ha practicado. */
public class Reminder extends BroadcastReceiver {
  static final String FIRE = "de.erickdiaz.meindeutsch.AVISO";

  static void schedule(Context c) {
    SharedPreferences p = Data.prefs(c);
    AlarmManager a = c.getSystemService(AlarmManager.class);
    PendingIntent pi = PendingIntent.getBroadcast(c, 9, new Intent(c, Reminder.class).setAction(FIRE), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    a.cancel(pi);
    if (!p.getBoolean("aviso", false)) return;
    String[] h = p.getString("hora", "19:00").split(":");
    Calendar t = Calendar.getInstance();
    t.set(Calendar.HOUR_OF_DAY, Integer.parseInt(h[0]));
    t.set(Calendar.MINUTE, Integer.parseInt(h[1]));
    t.set(Calendar.SECOND, 0);
    t.set(Calendar.MILLISECOND, 0);
    if (t.getTimeInMillis() <= System.currentTimeMillis()) t.add(Calendar.DAY_OF_MONTH, 1);
    a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t.getTimeInMillis(), pi);
  }

  @Override public void onReceive(Context c, Intent i) {
    if (FIRE.equals(i.getAction())) {
      Data d = new Data(c);
      if (!d.practicedToday()) show(c, d);
      Widget.refresh(c);
      Metas.refresh(c);
    }
    schedule(c);
    Peso.schedule(c);
    Avisos.schedule(c);
  }

  private static void show(Context c, Data d) {
    NotificationManager m = c.getSystemService(NotificationManager.class);
    m.createNotificationChannel(new NotificationChannel("diario", d.t("Recordatorio diario", "Tägliche Erinnerung"), NotificationManager.IMPORTANCE_DEFAULT));
    Intent o = new Intent(c, MainActivity.class).setAction("ruta.aviso").putExtra("ruta", "sesion").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
    int s = d.streak(), n = d.due();
    String text = s > 0 ? d.t("Llevas " + s + (s == 1 ? " día seguido." : " días seguidos."), s == 1 ? "Du hast 1 Tag geschafft." : "Du hast " + s + " Tage in Folge geschafft.")
        : d.t("Una sesión corta basta para empezar.", "Eine kurze Übung reicht für den Anfang.");
    if (n > 0) text += " " + d.t("Tarjetas pendientes: " + n + ".", "Fällige Karten: " + n + ".");
    m.notify(1, new Notification.Builder(c, "diario").setSmallIcon(R.drawable.aviso).setColor(0xffd8b46e)
        .setContentTitle(d.t("¿Practicamos alemán?", "Zeit für Deutsch?")).setContentText(text).setAutoCancel(true)
        .setContentIntent(PendingIntent.getActivity(c, 5, o, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)).build());
  }
}
