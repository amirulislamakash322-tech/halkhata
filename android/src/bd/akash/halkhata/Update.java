package bd.akash.halkhata;
import android.app.*; import android.content.*; import android.content.pm.*; import android.net.Uri; import android.os.*;
import java.io.*; import java.net.*; import java.security.MessageDigest; import java.util.*; import org.json.JSONObject;
/** নতুন ভার্সনের খবর নেয়, নোটিফিকেশন দেয়, আর APK নামিয়ে মিলিয়ে দেখে তবেই বসাতে দেয়। */
public class Update extends BroadcastReceiver {
  static class Bad extends Exception { Bad(String m) { super(m); } }
  static final long HOUR = 3600000L;
  static File apk(Context c) { return new File(new File(c.getCacheDir(), "share"), "update.apk"); }
  static int mine(Context c) throws Exception { return c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionCode; }

  /* ---- দিনে দুবার খবর নেওয়া; ফোন জাগা থাকলে তবেই ---- */
  static void plan(Context c) {
    AlarmManager m = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE); PendingIntent p = PendingIntent.getBroadcast(c, 3, new Intent(c, Update.class).setAction("check"), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    m.cancel(p); if (c.getSharedPreferences("upd", 0).getBoolean("on", false)) m.setInexactRepeating(AlarmManager.ELAPSED_REALTIME, SystemClock.elapsedRealtime() + 6 * HOUR, 12 * HOUR, p);
  }
  public void onReceive(final Context c, Intent i) {
    if (!"check".equals(i.getAction())) return; final PendingResult r = goAsync();
    new Thread() { public void run() { try { look(c); } catch (Exception e) { } finally { r.finish(); } } }.start();
  }
  static void look(Context c) throws Exception {
    SharedPreferences p = c.getSharedPreferences("upd", 0); String repo = p.getString("repo", ""); if (!p.getBoolean("on", false) || repo.isEmpty()) return;
    HttpURLConnection h = open("https://raw.githubusercontent.com/" + repo + "/main/version.json"); ByteArrayOutputStream o = new ByteArrayOutputStream();
    try { InputStream in = h.getInputStream(); byte[] b = new byte[8192]; int n; while ((n = in.read(b)) > 0) { o.write(b, 0, n); if (o.size() > 200000) return; } } finally { h.disconnect(); }
    JSONObject j = new JSONObject(o.toString("UTF-8")); int code = j.getInt("code"); if (code <= mine(c) || code <= p.getInt("told", 0)) return;
    String v = j.getString("version"), t = j.has("notes") && j.getJSONArray("notes").length() > 0 ? j.getJSONArray("notes").getString(0) : "চাপ দিয়ে দেখুন কী কী বদলেছে।"; if (v.length() > 12) v = v.substring(0, 12);
    NotificationManager n = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
    Class<?> ch = Class.forName("android.app.NotificationChannel"); NotificationManager.class.getMethod("createNotificationChannel", ch).invoke(n, ch.getConstructor(String.class, CharSequence.class, int.class).newInstance("update", "নতুন আপডেটের খবর", 3));
    Intent go = new Intent(c, MainActivity.class).putExtra("upd", true).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
    Notification.Builder b = new Notification.Builder(c).setSmallIcon(R.drawable.nt).setColor(0xFF0B3D38).setAutoCancel(true).setContentTitle("Personal Expense-এর নতুন ভার্সন " + bn(v)).setContentText(t).setStyle(new Notification.BigTextStyle().bigText(t))
      .setContentIntent(PendingIntent.getActivity(c, 4, go, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    Notification.Builder.class.getMethod("setChannelId", String.class).invoke(b, "update"); n.notify(2, b.build()); p.edit().putInt("told", code).commit();
  }
  static String bn(String s) { StringBuilder o = new StringBuilder(); for (char x : s.toCharArray()) o.append(x >= '0' && x <= '9' ? (char) (x - '0' + 0x09E6) : x); return o.toString(); }
  static HttpURLConnection open(String u) throws Exception { HttpURLConnection h = (HttpURLConnection) new URL(u).openConnection(); h.setConnectTimeout(8000); h.setReadTimeout(20000); h.setUseCaches(false); if (h.getResponseCode() != 200 || !"https".equals(h.getURL().getProtocol())) { h.disconnect(); throw new IOException(); } return h; }

  /* ---- নামানো ---- */
  static void get(MainActivity a, String url, String sha, int code) throws Exception {
    String repo = a.getSharedPreferences("upd", 0).getString("repo", ""), g = "https://github.com/" + repo; if (repo.isEmpty() || url.contains("..") || !(url.startsWith(g + "/raw/main/apk/") || url.startsWith(g + "/releases/download/"))) throw new Bad("আপডেটের ঠিকানাটা ঠিক নেই।");
    File f = apk(a), t = new File(f.getParentFile(), "update.part"); f.getParentFile().mkdirs(); if (f.exists() && sha.equals(hash(f))) { check(a, f, code); return; }
    f.delete(); HttpURLConnection h = open(url); long all = h.getContentLength(), got = 0; int last = -1;
    try { InputStream in = h.getInputStream(); FileOutputStream o = new FileOutputStream(t); try { byte[] b = new byte[32768]; int n; while ((n = in.read(b)) > 0) { o.write(b, 0, n); got += n; if (got > 80000000L) throw new Bad("ফাইলটা অস্বাভাবিক বড়, তাই নামানো হয়নি।"); int p = all > 0 ? (int) (100 * got / all) : 0; if (p != last) { last = p; a.upd("{s:'get',p:" + Math.min(p, 100) + "}"); } } } finally { o.close(); } } finally { h.disconnect(); }
    if (!sha.equals(hash(t))) { t.delete(); throw new Bad("নামানো ফাইলটা আসলটার সাথে মিলছে না। আবার চেষ্টা করুন।"); }
    try { check(a, t, code); } catch (Bad e) { t.delete(); throw e; } if (!t.renameTo(f)) throw new IOException();
  }
  static String hash(File f) throws Exception { MessageDigest m = MessageDigest.getInstance("SHA-256"); InputStream i = new FileInputStream(f); try { byte[] b = new byte[32768]; int n; while ((n = i.read(b)) > 0) m.update(b, 0, n); } finally { i.close(); } StringBuilder s = new StringBuilder(); for (byte x : m.digest()) s.append(String.format(Locale.US, "%02x", x)); return s.toString(); }
  /* একই অ্যাপ, একই সই, আর নতুন ভার্সন হলে তবেই */
  static void check(Context c, File f, int code) throws Exception {
    PackageManager m = c.getPackageManager(); PackageInfo n = m.getPackageArchiveInfo(f.getPath(), PackageManager.GET_SIGNATURES), o = m.getPackageInfo(c.getPackageName(), PackageManager.GET_SIGNATURES);
    if (n == null || !c.getPackageName().equals(n.packageName) || n.versionCode != code || n.versionCode <= o.versionCode || n.signatures != null && n.signatures.length > 0 && !new HashSet<Signature>(Arrays.asList(n.signatures)).equals(new HashSet<Signature>(Arrays.asList(o.signatures)))) throw new Bad("এই ফাইলটা এই অ্যাপের আসল আপডেট নয়, তাই বসানো হয়নি।");
  }
  /* ---- বসানো ---- */
  static boolean allowed(Context c) { try { return (Boolean) PackageManager.class.getMethod("canRequestPackageInstalls").invoke(c.getPackageManager()); } catch (Exception e) { return true; } }
  static boolean install(Activity a) { try { Uri u = Uri.parse(MainActivity.FILES + "update.apk"); a.startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(u, "application/vnd.android.package-archive").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)); return true; } catch (Exception e) { return false; } }
}
