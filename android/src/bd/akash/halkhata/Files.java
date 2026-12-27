package bd.akash.halkhata;
import android.content.*; import android.database.*; import android.net.Uri; import android.os.ParcelFileDescriptor; import java.io.*;
/** শেয়ার করা PDF/ছবি অন্য অ্যাপকে পড়তে দেয়; শুধু cache/share ফোল্ডার। */
public class Files extends ContentProvider {
  private File f(Uri u) throws FileNotFoundException {
    String n = u.getLastPathSegment();
    if (n == null || !n.matches("[A-Za-z0-9._-]+") || n.startsWith(".")) throw new FileNotFoundException();
    return new File(new File(getContext().getCacheDir(), "share"), n);
  }
  public boolean onCreate() { return true; }
  public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException { return ParcelFileDescriptor.open(f(u), ParcelFileDescriptor.MODE_READ_ONLY); }
  public String getType(Uri u) { String n = String.valueOf(u.getLastPathSegment()); return n.endsWith(".pdf") ? "application/pdf" : n.endsWith(".jpg") ? "image/jpeg" : "application/octet-stream"; }
  public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
    if (p == null) p = new String[]{"_display_name", "_size"};
    MatrixCursor c = new MatrixCursor(p); Object[] r = new Object[p.length];
    try { File x = f(u); for (int i = 0; i < p.length; i++) r[i] = "_display_name".equals(p[i]) ? x.getName() : "_size".equals(p[i]) ? (Object) Long.valueOf(x.length()) : null; c.addRow(r); } catch (IOException e) { }
    return c;
  }
  public Uri insert(Uri u, ContentValues v) { return null; }
  public int delete(Uri u, String s, String[] a) { return 0; }
  public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
