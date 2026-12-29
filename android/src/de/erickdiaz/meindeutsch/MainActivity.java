package de.erickdiaz.meindeutsch;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.appwidget.AppWidgetManager;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ComponentName;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.provider.Settings;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Locale;
import org.json.JSONObject;

/** Contenedor: Metas y el curso son la web; aquí solo vive lo que el navegador embebido no ofrece. */
public class MainActivity extends Activity {
  static final String BASE = "https://erickdiazruiz.github.io/deutsch/";
  private static final String PIN = "de.erickdiaz.meindeutsch.PONER_WIDGET";
  private static final int MIC = 1, NOTIF = 2, PICK = 3, SAVE = 4;
  static volatile boolean visible;
  private WebView web;
  private TextToSpeech tts;
  private boolean ttsReady;
  private String pendingText;
  private float pendingRate;
  private SpeechRecognizer rec;
  private ValueCallback<Uri[]> picker;
  private String toSave;
  private Uri shot;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    web = new WebView(this);
    web.setBackgroundColor(getColor(R.color.fondo));
    setContentView(web);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
    web.addJavascriptInterface(new Bridge(), "MeinDeutschApp");
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        if (r.getUrl().toString().startsWith(BASE)) return false;
        String sc = r.getUrl().getScheme();
        if ("https".equals(sc) || "http".equals(sc)) try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception e) { }
        return true;
      }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
        if (r.isForMainFrame()) v.loadDataWithBaseURL(null, "<meta name=viewport content='width=device-width'><body style='background:#000;color:#eceae4;font:18px sans-serif;display:grid;place-content:center;height:90vh;text-align:center;padding:24px'><p>No hay conexión. Conéctate a internet para abrir la app por primera vez.</p><p><a style='color:#8fa9d8' href='" + BASE + "metas/'>Probar otra vez</a></p>", "text/html", "utf-8", null);
      }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (picker != null) picker.onReceiveValue(null);
        picker = cb;
        boolean image = p.getAcceptTypes() != null && p.getAcceptTypes().length > 0 && p.getAcceptTypes()[0].startsWith("image/");
        Intent get = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(image ? "image/*" : "*/*")
            .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
        if (image && Build.VERSION.SDK_INT >= 29) try { // la foto nueva queda en la galería; no hace falta permiso
          ContentValues cv = new ContentValues();
          cv.put(MediaStore.Images.Media.DISPLAY_NAME, "metas-" + System.currentTimeMillis() + ".jpg");
          cv.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
          shot = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
          Intent cam = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, shot)
              .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
          cam.setClipData(ClipData.newRawUri("", shot));
          get = Intent.createChooser(get, "Foto").putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{cam});
        } catch (Exception e) { shot = null; }
        try { startActivityForResult(get, PICK); }
        catch (Exception e) { picker = null; return false; }
        return true;
      }
    });
    tts = new TextToSpeech(this, st -> {
      ttsReady = st == TextToSpeech.SUCCESS;
      if (ttsReady && pendingText != null) speak(pendingText, pendingRate);
      pendingText = null;
    });
    if (b == null || web.restoreState(b) == null) web.loadUrl(target(getIntent()));
    Reminder.schedule(this);
    Peso.schedule(this);
  }

  /** Solo se aceptan rutas propias y enlaces de acceso con el formato esperado. */
  private static String target(Intent i) {
    if (i != null && Intent.ACTION_VIEW.equals(i.getAction()) && i.getData() != null) {
      String p = i.getData().getLastPathSegment();
      if ("meindeutsch".equals(i.getData().getScheme()) && p != null && p.matches("[A-Za-z0-9_.-]{20,2000}")) return BASE + "#/vincular/" + p;
    }
    String r = i == null ? null : i.getStringExtra("ruta");
    if ("curso".equals(r)) return BASE + "#/";
    return BASE + (r != null && r.matches("metas/#[a-zA-Z0-9-]{1,60}") ? r : r != null && r.matches("[a-z0-9/]{1,60}") ? "#/" + r : "metas/"); // sin ruta: el resumen
  }

  @Override protected void onNewIntent(Intent i) {
    super.onNewIntent(i);
    if (PIN.equals(i.getAction())) { pin(i.getBooleanExtra("metas", false) ? Metas.class : Widget.class); return; }
    String r = i.getStringExtra("ruta");
    if ((r != null && !r.isEmpty()) || i.getData() != null) web.loadUrl(target(i));
  }

  @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }
  @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
  @Override protected void onPause() { super.onPause(); if (tts != null) tts.stop(); }
  @Override protected void onStart() { super.onStart(); visible = true; Rest.clear(this); }
  @Override protected void onStop() { super.onStop(); visible = false; Widget.refresh(this); Metas.refresh(this); }
  @Override protected void onDestroy() { if (tts != null) tts.shutdown(); if (rec != null) rec.destroy(); web.destroy(); super.onDestroy(); }

  private void pin(Class<?> w) {
    AppWidgetManager m = getSystemService(AppWidgetManager.class);
    if (m.isRequestPinAppWidgetSupported()) m.requestPinAppWidget(new ComponentName(this, w), null, null);
    else Toast.makeText(this, "Mantén pulsada la pantalla de inicio y elige Widgets", Toast.LENGTH_LONG).show();
  }

  private void speak(String t, float rate) {
    tts.setLanguage(Locale.GERMANY);
    tts.setSpeechRate(rate);
    tts.speak(t, TextToSpeech.QUEUE_FLUSH, null, "f");
  }

  private void result(String type, String text) {
    web.evaluateJavascript("window.__speech(" + JSONObject.quote(type) + "," + JSONObject.quote(text) + ")", null);
  }

  private void startListening() {
    if (!SpeechRecognizer.isRecognitionAvailable(this)) { result("error", "no"); return; }
    if (rec != null) rec.destroy();
    rec = SpeechRecognizer.createSpeechRecognizer(this);
    rec.setRecognitionListener(new RecognitionListener() {
      private boolean done;
      private void end(String k, String t) { if (!done) { done = true; result(k, t); } }
      @Override public void onResults(Bundle r) {
        ArrayList<String> l = r.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        if (l == null || l.isEmpty() || l.get(0).isEmpty()) end("error", "nada"); else end("ok", l.get(0));
      }
      @Override public void onError(int e) {
        end("error", e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT ? "nada"
            : e == SpeechRecognizer.ERROR_NETWORK || e == SpeechRecognizer.ERROR_NETWORK_TIMEOUT ? "red"
            : e == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS ? "permiso" : "no");
      }
      @Override public void onReadyForSpeech(Bundle p) { }
      @Override public void onBeginningOfSpeech() { }
      @Override public void onRmsChanged(float v) { }
      @Override public void onBufferReceived(byte[] x) { }
      @Override public void onEndOfSpeech() { }
      @Override public void onPartialResults(Bundle p) { }
      @Override public void onEvent(int t, Bundle p) { }
    });
    rec.startListening(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
        .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
        .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "de-DE").putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName()));
  }

  @Override public void onRequestPermissionsResult(int code, String[] p, int[] g) {
    boolean ok = g.length > 0 && g[0] == PackageManager.PERMISSION_GRANTED;
    if (code == NOTIF) web.evaluateJavascript("if(typeof render==='function'&&/peso-ajustes/.test(location.hash))render()", null);
    if (code == MIC) { if (ok) startListening(); else result("error", "permiso"); }
  }

  @Override protected void onActivityResult(int code, int res, Intent d) {
    Uri u = res == RESULT_OK && d != null ? d.getData() : null;
    if (code == PICK) {
      ClipData cd = res == RESULT_OK && d != null ? d.getClipData() : null;
      Uri[] got = null;
      if (cd != null && cd.getItemCount() > 0 && !(shot != null && shot.equals(cd.getItemAt(0).getUri()))) { got = new Uri[cd.getItemCount()]; for (int i = 0; i < got.length; i++) got[i] = cd.getItemAt(i).getUri(); }
      else if (u != null) got = new Uri[]{u};
      else if (res == RESULT_OK && shot != null) { got = new Uri[]{shot}; shot = null; }
      if (shot != null) { try { getContentResolver().delete(shot, null, null); } catch (Exception e) { } shot = null; }
      if (picker != null) { picker.onReceiveValue(got); picker = null; }
    }
    if (code == SAVE && u != null && toSave != null) try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(toSave.getBytes(StandardCharsets.UTF_8)); } catch (Exception e) { }
    if (code == SAVE) toSave = null;
  }

  private final class Bridge {
    @JavascriptInterface public void say(String t, double rate) {
      runOnUiThread(() -> { if (ttsReady) speak(t, (float) rate); else { pendingText = t; pendingRate = (float) rate; } });
    }
    @JavascriptInterface public void hush() { runOnUiThread(() -> { if (tts != null) tts.stop(); }); }
    @JavascriptInterface public void listen() {
      runOnUiThread(() -> {
        if (tts != null) tts.stop();
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) startListening();
        else requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, MIC);
      });
    }
    @JavascriptInterface public void widget(String json) {
      Data.prefs(MainActivity.this).edit().putString("resumen", json).apply();
      Widget.refresh(MainActivity.this);
    }
    /** La web avisa si hay una versión más nueva. */
    @JavascriptInterface public int version() {
      try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; } catch (Exception e) { return 0; }
    }
    /** Aviso de fin del descanso; con ms = 0 se anula. */
    @JavascriptInterface public void rest(double ms, String text, boolean sound) {
      Rest.set(MainActivity.this, (long) ms, text, sound);
      SharedPreferences p = Data.prefs(MainActivity.this);
      if (ms > 0 && Build.VERSION.SDK_INT >= 33 && !p.getBoolean("pidio", false)) runOnUiThread(() -> {
        p.edit().putBoolean("pidio", true).apply();
        if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, NOTIF);
      });
    }
    @JavascriptInterface public void pinWidget() { runOnUiThread(() -> pin(Widget.class)); }
    @JavascriptInterface public void pinMetas() { runOnUiThread(() -> pin(Metas.class)); }
    /** Resumen de los próximos días para el widget de Metas. */
    @JavascriptInterface public void metas(String json) {
      Data.prefs(MainActivity.this).edit().putString("metas", json).commit();
      Metas.refresh(MainActivity.this);
      Peso.schedule(MainActivity.this);
      Avisos.schedule(MainActivity.this);
    }
    @JavascriptInterface public boolean avisosOk() { return getSystemService(NotificationManager.class).areNotificationsEnabled(); }
    /** Pide permiso para avisar; si ya se negó antes, abre los ajustes del teléfono. */
    @JavascriptInterface public void avisar() {
      runOnUiThread(() -> {
        if (getSystemService(NotificationManager.class).areNotificationsEnabled()) return;
        SharedPreferences p = Data.prefs(MainActivity.this);
        if (Build.VERSION.SDK_INT >= 33 && (!p.getBoolean("pidioPeso", false) || shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS))) {
          p.edit().putBoolean("pidioPeso", true).apply();
          requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, NOTIF);
        } else startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()));
      });
    }
    @JavascriptInterface public void avisoPrueba(String t, String s) { Peso.show(MainActivity.this, t, s); }
    @JavascriptInterface public void avisoNoche(String t, String s) { Avisos.show(MainActivity.this, t, s, "metas/#comida"); }
    @JavascriptInterface public String reminder() {
      SharedPreferences p = Data.prefs(MainActivity.this);
      return "{\"on\":" + p.getBoolean("aviso", false) + ",\"time\":\"" + p.getString("hora", "19:00") + "\"}";
    }
    @JavascriptInterface public void setReminder(boolean on, String time) {
      if (!time.matches("([01]\\d|2[0-3]):[0-5]\\d")) return;
      Data.prefs(MainActivity.this).edit().putBoolean("aviso", on).putString("hora", time).commit();
      Reminder.schedule(MainActivity.this);
      if (on && Build.VERSION.SDK_INT >= 33) runOnUiThread(() -> {
        if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, NOTIF);
      });
    }
    @JavascriptInterface public void bars(String c) {
      runOnUiThread(() -> { try { int k = Color.parseColor(c); getWindow().setStatusBarColor(k); getWindow().setNavigationBarColor(k); web.setBackgroundColor(k); } catch (Exception e) { } });
    }
    @JavascriptInterface public void copy(String t) {
      runOnUiThread(() -> ((ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Mein Deutsch", t)));
    }
    @JavascriptInterface public void saveFile(String name, String text) {
      runOnUiThread(() -> {
        toSave = text;
        try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, name), SAVE); } catch (Exception e) { toSave = null; }
      });
    }
  }
}
