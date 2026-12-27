package bd.akash.halkhata;
import android.app.*; import android.content.*; import android.content.pm.PackageManager; import android.net.Uri; import android.os.*; import android.provider.MediaStore; import android.security.keystore.*; import android.speech.RecognizerIntent; import android.util.Base64; import android.view.*; import android.webkit.*;
import java.io.*; import java.nio.charset.StandardCharsets; import java.security.KeyStore; import java.util.*; import javax.crypto.*; import javax.crypto.spec.GCMParameterSpec; import org.json.JSONObject;

public class MainActivity extends Activity {
  static final String HOST = "appassets.androidplatform.net", FILES = "content://bd.akash.halkhata.files/";
  WebView w; ValueCallback<Uri[]> pick; String voiceId = "", pend = ""; boolean ready, toUpd, waitPerm; volatile boolean getting; final Handler ui = new Handler(Looper.getMainLooper());

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    w = new WebView(this); w.setBackgroundColor(0xFF0B3D38); setContentView(w); toUpd = getIntent().getBooleanExtra("upd", false);
    WebSettings s = w.getSettings(); s.setJavaScriptEnabled(true); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setSaveFormData(false);
    s.setTextZoom((int) (100 * Math.min(1.15f, getResources().getConfiguration().fontScale)));
    if (Build.VERSION.SDK_INT >= 26) try { View.class.getMethod("setImportantForAutofill", int.class).invoke(w, 8); } catch (Exception e) { }
    w.addJavascriptInterface(new Bridge(), "HK");
    w.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl(); if (!HOST.equals(u.getHost())) return null;
        String p = u.getPath() == null || u.getPath().equals("/") ? "index.html" : u.getPath().substring(1);
        try { String m = p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "text/javascript" : p.endsWith(".css") ? "text/css" : "font/woff2"; return new WebResourceResponse(m, m.startsWith("text") ? "utf-8" : null, getAssets().open("web/" + p)); }
        catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0])); }
      }
      @Override public void onPageFinished(WebView v, String u) { ready = true; goUpd(); }
      public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
      @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return true; }
    });
    w.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) {
        if (pick != null) pick.onReceiveValue(null); pick = c;
        String[] t = p.getAcceptTypes(); if (t != null && t.length > 0 && "image/*".equals(t[0])) try {
          File f = cam(); f.getParentFile().mkdirs(); f.delete(); Uri u = Uri.parse(FILES + "cam.jpg"); int g = Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION;
          Intent k = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, u).addFlags(g); k.setClipData(ClipData.newRawUri("", u));
          startActivityForResult(Intent.createChooser(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"), "রসিদের ছবি").putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{k}).addFlags(g), 6); return true;
        } catch (ActivityNotFoundException e) { pick = null; return false; }
        try { startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), 1); } catch (ActivityNotFoundException e) { pick = null; return false; }
        return true;
      }
    });
    w.loadUrl("https://" + HOST + "/index.html");
  }
  void cb(String k, String json) { w.evaluateJavascript("hkCb('" + k + "'," + json + ")", null); }
  File cam() { return new File(new File(getCacheDir(), "share"), "cam.jpg"); }
  /* আপডেটের নোটিফিকেশনে চাপ দিলে সোজা আপডেটের পাতা */
  void goUpd() { if (ready && toUpd) { toUpd = false; cb("go", "'update'"); } }
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); if (i.getBooleanExtra("upd", false)) { toUpd = true; goUpd(); } }
  @Override protected void onResume() { super.onResume(); if (waitPerm) { waitPerm = false; if (Update.allowed(this)) Update.install(this); } }
  void upd(final String json) { ui.post(new Runnable() { public void run() { cb("upd", json); } }); }
  @Override public void onBackPressed() { w.evaluateJavascript("hkBack()", new ValueCallback<String>() { public void onReceiveValue(String r) { if (!"true".equals(r)) moveTaskToBack(true); } }); }

  @Override protected void onActivityResult(int q, int res, Intent d) {
    boolean ok = res == RESULT_OK;
    if (q == 1 && pick != null) { pick.onReceiveValue(ok && d != null && d.getData() != null ? new Uri[]{d.getData()} : null); pick = null; }
    else if (q == 6 && pick != null) { Uri u = !ok ? null : d != null && d.getData() != null ? d.getData() : cam().length() > 0 ? Uri.parse(FILES + "cam.jpg") : null; pick.onReceiveValue(u == null ? null : new Uri[]{u}); pick = null; }
    else if (q == 2) {
      ArrayList<String> l = ok && d != null ? d.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS) : null;
      cb("voice", "{id:" + JSONObject.quote(voiceId) + ",text:" + JSONObject.quote(l == null || l.isEmpty() ? "" : l.get(0)) + "}");
    } else if (q == 3) { String o = ""; if (ok) try { o = seal("hk_bio", pend.getBytes(StandardCharsets.UTF_8), true); } catch (Exception e) { drop("hk_bio"); } pend = ""; cb("enrolled", JSONObject.quote(o)); }
    else if (q == 4) { String o = ""; if (ok) try { o = new String(unseal("hk_bio", pend), StandardCharsets.UTF_8); } catch (Exception e) { } pend = ""; cb("bio", JSONObject.quote(o)); }
  }

  /* ---- ফোনের Keystore: চাবি ফোনের বাইরে বের হয় না ---- */
  static SecretKey key(String a, boolean auth) throws Exception {
    KeyStore k = KeyStore.getInstance("AndroidKeyStore"); k.load(null);
    if (k.containsAlias(a)) return (SecretKey) k.getKey(a, null);
    KeyGenerator g = KeyGenerator.getInstance("AES", "AndroidKeyStore");
    KeyGenParameterSpec.Builder b = new KeyGenParameterSpec.Builder(a, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT).setKeySize(256).setBlockModes("GCM").setEncryptionPaddings("NoPadding");
    if (auth) b.setUserAuthenticationRequired(true).setUserAuthenticationValidityDurationSeconds(30);
    g.init(b.build()); return g.generateKey();
  }
  static void drop(String a) { try { KeyStore k = KeyStore.getInstance("AndroidKeyStore"); k.load(null); k.deleteEntry(a); } catch (Exception e) { } }
  static String seal(String a, byte[] p, boolean auth) throws Exception {
    Cipher c = Cipher.getInstance("AES/GCM/NoPadding"); c.init(Cipher.ENCRYPT_MODE, key(a, auth)); byte[] iv = c.getIV(), x = c.doFinal(p), o = new byte[1 + iv.length + x.length];
    o[0] = (byte) iv.length; System.arraycopy(iv, 0, o, 1, iv.length); System.arraycopy(x, 0, o, 1 + iv.length, x.length); return Base64.encodeToString(o, Base64.NO_WRAP);
  }
  static byte[] unseal(String a, String s) throws Exception {
    byte[] o = Base64.decode(s, 0); int n = o[0]; KeyStore k = KeyStore.getInstance("AndroidKeyStore"); k.load(null); Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
    c.init(Cipher.DECRYPT_MODE, (SecretKey) k.getKey(a, null), new GCMParameterSpec(128, o, 1, n)); return c.doFinal(o, 1 + n, o.length - 1 - n);
  }
  boolean confirm(String t, int code) { KeyguardManager k = (KeyguardManager) getSystemService(KEYGUARD_SERVICE); Intent i = k.createConfirmDeviceCredentialIntent("Personal Expense", t); if (i == null) return false; startActivityForResult(i, code); return true; }
  static byte[] read(File f) throws IOException { DataInputStream i = new DataInputStream(new FileInputStream(f)); try { byte[] b = new byte[(int) f.length()]; i.readFully(b); return b; } finally { i.close(); } }

  class Bridge {
    File f() { return new File(getFilesDir(), "khata.json"); }
    File bak() { return new File(getFilesDir(), "khata.bak"); }
    @JavascriptInterface public synchronized String load() {
      for (File x : new File[]{f(), bak()}) try { String s = new String(read(x), StandardCharsets.UTF_8); new JSONObject(s); return s; } catch (Exception e) { }
      return "";
    }
    @JavascriptInterface public synchronized boolean store(String s) {
      File t = new File(getFilesDir(), "khata.tmp");
      try { FileOutputStream o = new FileOutputStream(t); try { o.write(s.getBytes(StandardCharsets.UTF_8)); o.getFD().sync(); } finally { o.close(); }
        if (f().exists() && System.currentTimeMillis() - bak().lastModified() > 3600000L) { File b2 = new File(getFilesDir(), "khata.bk2"); FileOutputStream o2 = new FileOutputStream(b2); try { o2.write(read(f())); } finally { o2.close(); } b2.renameTo(bak()); }
        return t.renameTo(f());
      } catch (Exception e) { return false; }
    }
    @JavascriptInterface public String ksWrap(String s) { try { return seal("hk_dev", s.getBytes(StandardCharsets.UTF_8), false); } catch (Exception e) { return ""; } }
    @JavascriptInterface public String ksUnwrap(String s) { try { return new String(unseal("hk_dev", s), StandardCharsets.UTF_8); } catch (Exception e) { return ""; } }
    @JavascriptInterface public boolean bioAvailable() { return ((KeyguardManager) getSystemService(KEYGUARD_SERVICE)).isDeviceSecure(); }
    @JavascriptInterface public void bioEnroll(final String raw) { ui.post(new Runnable() { public void run() { drop("hk_bio"); pend = raw; if (!confirm("চালু করতে আপনার পরিচয় দিন", 3)) cb("enrolled", "''"); } }); }
    @JavascriptInterface public void bioUnlock(final String x) { ui.post(new Runnable() { public void run() { pend = x; if (!confirm("পাসওয়ার্ডের ঘর খুলুন", 4)) cb("bio", "''"); } }); }
    @JavascriptInterface public void secure(final boolean on) { ui.post(new Runnable() { public void run() { if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE); } }); }
    @JavascriptInterface public void bars(final boolean dark) { ui.post(new Runnable() { public void run() { getWindow().setNavigationBarColor(dark ? 0xFF0A1B1A : 0xFFEDF3F1); getWindow().getDecorView().setSystemUiVisibility(dark ? 0 : 0x10); w.setBackgroundColor(dark ? 0xFF0A1B1A : 0xFFEDF3F1); } }); }
    @JavascriptInterface public void top(final boolean ai, final boolean dark) { ui.post(new Runnable() { public void run() { getWindow().setStatusBarColor(ai ? (dark ? 0xFF6A5FE0 : 0xFF5247C4) : dark ? 0xFF082B29 : 0xFF0B3D38); } }); }
    /* ---- আপডেট: নামানো, মিলিয়ে দেখা, বসানো ---- */
    @JavascriptInterface public void updCfg(String repo, final boolean on) {
      if (!repo.matches("[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+")) repo = ""; final SharedPreferences p = getSharedPreferences("upd", 0); final boolean ask = on && !p.getBoolean("on", false);
      p.edit().putString("repo", repo).putBoolean("on", on).commit(); ui.post(new Runnable() { public void run() {
        if (ask && Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 7); Update.plan(MainActivity.this); } });
    }
    @JavascriptInterface public void updGet(final String url, final String sha, final int code) {
      synchronized (this) { if (getting) return; getting = true; }
      new Thread() { public void run() { try { Update.get(MainActivity.this, url, sha, code); upd("{s:'ready'}"); } catch (Update.Bad e) { upd("{s:'err',m:" + JSONObject.quote(e.getMessage()) + "}"); } catch (Exception e) { upd("{s:'err',m:'নামানো শেষ হয়নি। ইন্টারনেট আর ফোনের জায়গা দেখে আবার চেষ্টা করুন।'}"); } finally { getting = false; } } }.start();
    }
    @JavascriptInterface public void updInstall() { ui.post(new Runnable() { public void run() {
      if (!Update.apk(MainActivity.this).exists()) { cb("upd", "{s:'err',m:'ফাইলটা আর নেই, আবার নামান।'}"); return; }
      if (Update.allowed(MainActivity.this)) { if (!Update.install(MainActivity.this)) cb("upd", "{s:'err',m:'ইনস্টলের পাতা খোলা যায়নি।'}"); return; }
      try { startActivity(new Intent("android.settings.MANAGE_UNKNOWN_APP_SOURCES", Uri.parse("package:" + getPackageName()))); waitPerm = true; cb("upd", "{s:'perm'}"); } catch (Exception e) { cb("upd", "{s:'err',m:'ফোনের সেটিংস থেকে এই অ্যাপকে ইনস্টলের অনুমতি দিন।'}"); }
    } }); }
    @JavascriptInterface public void copy(final String t, final boolean secret) { ui.post(new Runnable() { public void run() {
      final ClipboardManager m = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE); final ClipData c = ClipData.newPlainText("", t);
      if (secret) { try { PersistableBundle b = new PersistableBundle(); b.putBoolean("android.content.extra.IS_SENSITIVE", true); ClipDescription.class.getMethod("setExtras", PersistableBundle.class).invoke(c.getDescription(), b); } catch (Exception e) { } }
      m.setPrimaryClip(c); ui.removeCallbacksAndMessages("clip");
      if (secret) ui.postAtTime(new Runnable() { public void run() { m.setPrimaryClip(ClipData.newPlainText("", "")); } }, "clip", SystemClock.uptimeMillis() + 45000);
    } }); }
    @JavascriptInterface public void open(String u) { Uri x = Uri.parse(u); if ("https".equals(x.getScheme()) && "github.com".equals(x.getHost())) try { startActivity(new Intent(Intent.ACTION_VIEW, x)); } catch (ActivityNotFoundException e) { } }
    @JavascriptInterface public void voice(final String id) { ui.post(new Runnable() { public void run() { voiceId = id;
      Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM).putExtra(RecognizerIntent.EXTRA_LANGUAGE, "bn-BD").putExtra(RecognizerIntent.EXTRA_PROMPT, "খরচ বা মিলের কথা বলুন");
      try { startActivityForResult(i, 2); } catch (ActivityNotFoundException e) { cb("voice", "{id:'',text:'',err:'এই ফোনে Google ভয়েস টাইপিং নেই'}"); } } }); }
    @JavascriptInterface public void shareText(String t) { startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t), "পাঠান")); }
    @JavascriptInterface public boolean share(String n, String mime, String b, String text) {
      try { if (!n.matches("[A-Za-z0-9._-]+")) return false; File d = new File(getCacheDir(), "share"); d.mkdirs(); File[] old = d.listFiles(); if (old != null) for (File x : old) if (System.currentTimeMillis() - x.lastModified() > 86400000L) x.delete();
        FileOutputStream o = new FileOutputStream(new File(d, n)); try { o.write(Base64.decode(b, 0)); } finally { o.close(); }
        Uri u = Uri.parse(FILES + n); Intent i = new Intent(Intent.ACTION_SEND).setType(mime).putExtra(Intent.EXTRA_STREAM, u).putExtra(Intent.EXTRA_TEXT, text).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); i.setClipData(ClipData.newRawUri("", u));
        startActivity(Intent.createChooser(i, text).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)); return true; } catch (Exception e) { return false; }
    }
    @JavascriptInterface public boolean save(String n, String mime, String b) {
      if (Build.VERSION.SDK_INT < 29) return false; Uri u = null; ContentResolver r = getContentResolver();
      try { ContentValues v = new ContentValues(); v.put("_display_name", n); v.put("mime_type", mime); v.put("relative_path", "Download/PersonalExpense"); u = r.insert(Uri.parse("content://media/external/downloads"), v); OutputStream o = r.openOutputStream(u); try { o.write(Base64.decode(b, 0)); } finally { o.close(); } return true; }
      catch (Exception e) { if (u != null) try { r.delete(u, null, null); } catch (Exception z) { } return false; }
    }
    @JavascriptInterface public void reminder(final boolean on, int h, int m) { getSharedPreferences("rem", 0).edit().putBoolean("on", on).putInt("h", h).putInt("m", m).commit(); ui.post(new Runnable() { public void run() {
      if (on && Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 5); Remind.plan(MainActivity.this); } }); }
  }
}
