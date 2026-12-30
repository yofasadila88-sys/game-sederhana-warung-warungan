package id.yofasadila.kopikeliling;
import android.annotation.SuppressLint; import android.app.Activity; import android.os.Build; import android.os.Bundle; import android.view.View; import android.view.WindowManager; import android.webkit.JavascriptInterface; import android.webkit.ValueCallback; import android.webkit.WebResourceRequest; import android.webkit.WebResourceResponse; import android.webkit.WebSettings; import android.webkit.WebView; import android.webkit.WebViewClient; import android.widget.Toast;
import java.io.IOException; import java.io.InputStream; import java.util.HashMap; import java.util.Map;
/** Pembungkus Android untuk HP dan tablet: gim dibuka dari dalam APK, tanpa izin apa pun dan tanpa internet. */
public class MainActivity extends Activity {
  static final String HOST = "gim.kopikeliling.invalid"; private WebView w; private long last;
  @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"}) @Override protected void onCreate(Bundle b) {
    super.onCreate(b); getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (Build.VERSION.SDK_INT >= 28) try { WindowManager.LayoutParams p = getWindow().getAttributes(); WindowManager.LayoutParams.class.getField("layoutInDisplayCutoutMode").setInt(p, 1); getWindow().setAttributes(p); } catch (Exception e) { /* tanpa area poni */ }
    w = new WebView(this); w.setBackgroundColor(0xff0a0e1c); w.setOverScrollMode(View.OVER_SCROLL_NEVER); w.setVerticalScrollBarEnabled(false); w.setHorizontalScrollBarEnabled(false); setContentView(w); bars();
    getWindow().getDecorView().setOnSystemUiVisibilityChangeListener(new View.OnSystemUiVisibilityChangeListener() { @Override public void onSystemUiVisibilityChange(int v) { if ((v & View.SYSTEM_UI_FLAG_FULLSCREEN) == 0) bars(); } });
    WebSettings s = w.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100); s.setUseWideViewPort(true);
    w.addJavascriptInterface(new Jembatan(), "KKSApp");
    w.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return HOST.equals(r.getUrl().getHost()) ? berkas(r.getUrl().getPath()) : kosong(404); }
      @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return !u.startsWith("https://" + HOST + "/"); }
    });
    w.loadUrl("https://" + HOST + "/index.html");
  }
  class Jembatan { @JavascriptInterface public String jenis() { return "android"; } @JavascriptInterface public void quit() { runOnUiThread(new Runnable() { @Override public void run() { finish(); } }); } }
  private WebResourceResponse kosong(int c) { return new WebResourceResponse("text/plain", "utf-8", c, "Tidak ada", new HashMap<String, String>(), new java.io.ByteArrayInputStream(new byte[0])); }
  private WebResourceResponse berkas(String p) {
    if (p == null || p.equals("/") || p.isEmpty()) p = "/index.html";
    try { InputStream i = getAssets().open("gim" + p); Map<String, String> h = new HashMap<String, String>(); h.put("Cache-Control", "no-cache"); String m = mime(p); return new WebResourceResponse(m, m.startsWith("text/") || m.endsWith("json") ? "utf-8" : null, 200, "OK", h, i); } catch (IOException e) { return kosong(404); }
  }
  private static String mime(String p) {
    String e = p.substring(p.lastIndexOf('.') + 1); switch (e) { case "html": return "text/html"; case "js": return "text/javascript"; case "css": return "text/css"; case "json": return "application/json"; case "webmanifest": return "application/manifest+json"; case "webp": return "image/webp"; case "png": return "image/png"; case "jpg": return "image/jpeg"; case "svg": return "image/svg+xml"; case "mp3": return "audio/mpeg"; case "ogg": return "audio/ogg"; case "m4a": return "audio/mp4"; case "woff2": return "font/woff2"; case "woff": return "font/woff"; case "wasm": return "application/wasm"; case "glb": return "model/gltf-binary"; default: return "application/octet-stream"; }
  }
  private void bars() { w.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION); }
  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) bars(); }
  /** Tombol kembali: menutup panel atau membuka jeda di dalam gim; di menu utama harus ditekan dua kali untuk keluar. */
  @Override public void onBackPressed() {
    w.evaluateJavascript("window.kksBack?kksBack():false", new ValueCallback<String>() { @Override public void onReceiveValue(String v) { if ("true".equals(v)) return; long n = System.currentTimeMillis(); if (n - last < 2200) finish(); else { last = n; Toast.makeText(MainActivity.this, "Tekan sekali lagi untuk keluar", Toast.LENGTH_SHORT).show(); } } });
  }
  @Override protected void onPause() { super.onPause(); w.onPause(); }
  @Override protected void onResume() { super.onResume(); w.onResume(); bars(); }
  @Override protected void onDestroy() { w.destroy(); super.onDestroy(); }
}
