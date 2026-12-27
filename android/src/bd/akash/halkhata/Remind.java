package bd.akash.halkhata;
import android.app.*; import android.content.*; import java.util.Calendar;
/** রোজ রাতে মিল ও খরচ লেখার কথা মনে করায়। */
public class Remind extends BroadcastReceiver {
  static PendingIntent pi(Context c) { return PendingIntent.getBroadcast(c, 1, new Intent(c, Remind.class).setAction("remind"), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE); }
  static void plan(Context c) {
    SharedPreferences p = c.getSharedPreferences("rem", 0); AlarmManager m = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE); m.cancel(pi(c));
    if (!p.getBoolean("on", false)) return;
    Calendar k = Calendar.getInstance(); k.set(Calendar.HOUR_OF_DAY, p.getInt("h", 21)); k.set(Calendar.MINUTE, p.getInt("m", 30)); k.set(Calendar.SECOND, 0);
    if (k.getTimeInMillis() <= System.currentTimeMillis() + 1000) k.add(Calendar.DATE, 1);
    m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, k.getTimeInMillis(), pi(c));
  }
  public void onReceive(Context c, Intent i) {
    plan(c); Update.plan(c); if (!"remind".equals(i.getAction())) return;
    NotificationManager n = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
    try {
      Class<?> ch = Class.forName("android.app.NotificationChannel");
      Object o = ch.getConstructor(String.class, CharSequence.class, int.class).newInstance("daily", "রোজ রাতে মনে করানো", 3);
      NotificationManager.class.getMethod("createNotificationChannel", ch).invoke(n, o);
      Notification.Builder b = new Notification.Builder(c).setSmallIcon(R.drawable.nt).setColor(0xFF0B3D38).setAutoCancel(true)
        .setContentTitle("আজ কয় মিল খেলেন?").setContentText("মিল আর আজকের খরচ হিসাবে তুলে রাখুন।")
        .setContentIntent(PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE));
      Notification.Builder.class.getMethod("setChannelId", String.class).invoke(b, "daily");
      n.notify(1, b.build());
    } catch (Exception e) { }
  }
}
