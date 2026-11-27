package com.nyracube.app;

import android.app.Activity;
import android.content.Intent;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.os.SystemClock;
import org.json.JSONObject;
import java.io.*;
import java.util.concurrent.*;
import android.os.Bundle;
import android.os.Vibrator;
import android.os.VibrationEffect;
import android.media.AudioManager;
import android.provider.Settings;
import android.graphics.Color;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.webkit.WebView;
import android.webkit.WebSettings;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.ValueCallback;
import android.webkit.JavascriptInterface;
import android.net.Uri;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/** Local training host. Online tutorials run in a separate bridge-free activity. */
public final class MainActivity extends Activity {
    private WebView web;
    private FrameLayout root;
    private boolean inForeground;
    private String activeTheme;
    private Vibrator vibrator;
    private TurnAudio turnAudio;
    private TimerProvider timerProvider;
    private TimerSignals timerSignals;
    private SmartCubeBle smartCube;
    private final ExecutorService timerExecutor = Executors.newSingleThreadExecutor();
    private final ExecutorService fileExecutor = Executors.newSingleThreadExecutor();
    private String documentId, documentText, documentName, documentMime;
    private StringBuilder documentBuffer;
    private static final int CREATE_DOCUMENT = 501, OPEN_DOCUMENT = 502, MAX_DOCUMENT_BYTES = 25*1024*1024;
    private static final String HOST = "appassets.androidplatform.net";

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        vibrator = (Vibrator) getSystemService(VIBRATOR_SERVICE);
        turnAudio = new TurnAudio(this);
        timerProvider = new TimerProvider(this);timerSignals = new TimerSignals(this);
        smartCube = new SmartCubeBle(this,new SmartCubeBle.Sink(){public void send(final JSONObject event){runOnUiThread(new Runnable(){public void run(){if(web!=null)web.evaluateJavascript("window.NyracubeSmartNative&&window.NyracubeSmartNative("+event.toString()+")",null);}});}});
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        activeTheme = getPreferences(MODE_PRIVATE).getString("theme", "glass");
        int background = "black".equals(activeTheme) ? Color.BLACK : Color.rgb(17,18,23);
        Window window = getWindow();
        window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
        window.setStatusBarColor(background);
        window.setNavigationBarColor(background);
        window.getDecorView().setSystemUiVisibility(0);
        root = new FrameLayout(this);
        root.setBackgroundColor(background);
        root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override public WindowInsets onApplyWindowInsets(View view, WindowInsets insets) {
                view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                    insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
                return insets.consumeSystemWindowInsets();
            }
        });
        web = new WebView(this);
        web.setBackgroundColor(background);
        WebView.setWebContentsDebuggingEnabled(false);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setTextZoom(100);
        // The host serves bundled local content only. No external navigation
        // is available to this narrowly scoped bridge. YouTube uses its own activity.
        web.addJavascriptInterface(new NativeControls(), "AndroidBridge");
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String path = uri.getPath();
                if (!HOST.equals(uri.getHost()) || !"https".equals(uri.getScheme()) ||
                    path == null || !path.startsWith("/assets/") || path.contains("..")) {
                    return blocked();
                }
                try {
                    String name = path.substring(8);
                    if ("video-player.html".equals(name)) return blocked();
                    InputStream stream = getAssets().open(name);
                    String mime = name.endsWith(".html") ? "text/html" :
                        name.endsWith(".css") ? "text/css" :
                        name.endsWith(".js") ? "application/javascript" :
                        name.endsWith(".json") ? "application/json" : name.endsWith(".ttf") ? "font/ttf" : name.endsWith(".txt") ? "text/plain" : "application/octet-stream";
                    Map<String,String> headers = new HashMap<String,String>();
                    headers.put("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'");
                    headers.put("X-Content-Type-Options", "nosniff");
                    return new WebResourceResponse(mime, "UTF-8", 200, "OK", headers, stream);
                } catch (Exception error) { return blocked(); }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !HOST.equals(request.getUrl().getHost());
            }
        });
        root.addView(web, new FrameLayout.LayoutParams(-1,-1));
        setContentView(root);
        root.requestApplyInsets();
        web.loadUrl("https://"+HOST+"/assets/index.html");
    }
    private WebResourceResponse blocked() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null,
            new ByteArrayInputStream(new byte[0]));
    }
    private volatile String activeLanguage="de";
    public final class NativeControls {
        @JavascriptInterface public boolean smartCubeAvailable(){return true;}
        @JavascriptInterface public void smartCubeScan(){runOnUiThread(new Runnable(){public void run(){if(inForeground)smartCube.scan();}});}
        @JavascriptInterface public void smartCubeStopScan(){runOnUiThread(new Runnable(){public void run(){smartCube.stopScan();}});}
        @JavascriptInterface public void smartCubeOpenSettings(){runOnUiThread(new Runnable(){public void run(){if(inForeground)try{startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,Uri.parse("package:"+getPackageName())));}catch(Exception ignored){}}});}
        @JavascriptInterface public void smartCubeEnableBluetooth(){runOnUiThread(new Runnable(){public void run(){if(inForeground)smartCube.enableBluetooth();}});}
        @JavascriptInterface public void smartCubeConnect(final String id){if(id==null||id.length()>80)return;runOnUiThread(new Runnable(){public void run(){if(inForeground)smartCube.connect(id);}});}
        @JavascriptInterface public void smartCubeDisconnect(){runOnUiThread(new Runnable(){public void run(){smartCube.disconnect(true);}});}
        @JavascriptInterface public void smartCubeWrite(final String id,final String data,final int generation){if(id==null||data==null||id.length()>80||data.length()>100)return;runOnUiThread(new Runnable(){public void run(){if(inForeground)smartCube.write(id,data,generation);}});}
        @JavascriptInterface public void setLanguage(String value){activeLanguage="en".equals(value)?"en":"de";}
        @JavascriptInterface public boolean openTutorialSection(final String id,final String fontSize) {if(!TutorialCatalog.containsSection(id)||!inForeground)return false;runOnUiThread(new Runnable(){public void run(){if(!inForeground)return;Intent intent=new Intent(MainActivity.this,TutorialVideoActivity.class);intent.putExtra("section_id",id);intent.putExtra("font_size",fontSize);intent.putExtra("theme",activeTheme);intent.putExtra("language",activeLanguage);startActivity(intent);}});return true;}
        @JavascriptInterface public boolean openTutorialVideo(final String id,final String fontSize) {final String section=TutorialCatalog.sectionForVideo(id);if(section==null||!inForeground)return false;runOnUiThread(new Runnable(){public void run(){if(!inForeground)return;Intent intent=new Intent(MainActivity.this,TutorialVideoActivity.class);intent.putExtra("section_id",section);intent.putExtra("video_id",id);intent.putExtra("font_size",fontSize);intent.putExtra("theme",activeTheme);intent.putExtra("language",activeLanguage);startActivity(intent);}});return true;}
        @JavascriptInterface public String timerClockId() {try{return "android-boot-"+Settings.Global.getInt(getContentResolver(),Settings.Global.BOOT_COUNT,0);}catch(Exception ignored){return "android";}}
        @JavascriptInterface public double monotonicMillis() {return (double)SystemClock.elapsedRealtime();}
        @JavascriptInterface public void timerRequest(final String id, final String json) {
            if (id == null || id.length()>120 || json == null || json.length()>20000) return;
            timerExecutor.execute(new Runnable(){public void run(){try {timerReply(id,timerProvider.request(new JSONObject(json)));}catch(Exception error){timerError(id,"Der Auftrag konnte nicht abgeschlossen werden: "+error.getMessage());}}});
        }
        @JavascriptInterface public void timerCue(final String kind) {runOnUiThread(new Runnable(){public void run(){if(inForeground && timerSignals!=null)timerSignals.play(kind);}});}
        @JavascriptInterface public boolean copyText(final String text) {if(text==null||text.length()>100000)return false;runOnUiThread(new Runnable(){public void run(){ClipboardManager clipboard=(ClipboardManager)getSystemService(CLIPBOARD_SERVICE);clipboard.setPrimaryClip(ClipData.newPlainText("Nyracube",text));}});return true;}
        @JavascriptInterface public void beginDocument(final String id,final String name,final String mime) {
            synchronized(MainActivity.this){if(documentId!=null){timerError(id,"Ein Dateidialog ist bereits geöffnet.");return;}documentId=id;documentName=name.replaceAll("[^a-zA-Z0-9._-]","_");documentMime=mime;documentBuffer=new StringBuilder();}
        }
        @JavascriptInterface public void appendDocument(final String id,final String chunk) {synchronized(MainActivity.this){if(id.equals(documentId)&&documentBuffer!=null&&chunk!=null){if(documentBuffer.length()+chunk.length()>MAX_DOCUMENT_BYTES){documentId=null;documentBuffer=null;timerError(id,"Die Datei ist zu groß.");}else documentBuffer.append(chunk);}}}
        @JavascriptInterface public void finishDocument(final String id) {runOnUiThread(new Runnable(){public void run(){synchronized(MainActivity.this){if(!id.equals(documentId)||documentBuffer==null)return;documentText=documentBuffer.toString();documentBuffer=null;}try{Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT);intent.addCategory(Intent.CATEGORY_OPENABLE);intent.setType(documentMime);intent.putExtra(Intent.EXTRA_TITLE,documentName);startActivityForResult(intent,CREATE_DOCUMENT);}catch(Exception e){clearDocument();timerError(id,"Kein Dateiauswahldialog verfügbar.");}}});}
        @JavascriptInterface public void openDocument(final String id) {runOnUiThread(new Runnable(){public void run(){if(documentId!=null){timerError(id,"Ein Dateidialog ist bereits geöffnet.");return;}documentId=id;try{Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT);intent.addCategory(Intent.CATEGORY_OPENABLE);intent.setType("*/*");startActivityForResult(intent,OPEN_DOCUMENT);}catch(Exception e){clearDocument();timerError(id,"Kein Dateiauswahldialog verfügbar.");}}});}

        @JavascriptInterface public void playFeedback(final String kind, final int strength,
                final boolean sound, final double duration, final String soundStyle) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    if (!inForeground) return;
                    if ("quiz-correct".equals(kind) || "quiz-wrong".equals(kind)) {
                        final boolean correct = "quiz-correct".equals(kind);
                        try {
                            boolean enabled = Settings.System.getInt(getContentResolver(), Settings.System.HAPTIC_FEEDBACK_ENABLED, 1) != 0;
                            if (strength > 0 && enabled && vibrator != null && vibrator.hasVibrator())
                                vibrator.vibrate(AnswerHaptics.create(correct, strength, vibrator.hasAmplitudeControl()));
                        } catch (RuntimeException error) { /* Audio remains independent. */ }
                        if (correct && sound && timerSignals != null) timerSignals.play("correct");
                        return;
                    }
                    if (!("move".equals(kind) || "reset".equals(kind))) return;
                    final boolean reset = "reset".equals(kind);
                    try {
                        int level = Math.max(0, Math.min(3, strength));
                        boolean enabled = Settings.System.getInt(getContentResolver(), Settings.System.HAPTIC_FEEDBACK_ENABLED, 1) != 0;
                        if (level > 0 && enabled && vibrator != null && vibrator.hasVibrator()) {
                            int[] amplitudes = {0, 55, 125, 220};
                            long[] shortDurations = {0, 14, 21, 29};
                            long[] longDurations = {0, 55, 75, 95};
                            int amplitude = vibrator.hasAmplitudeControl() ? amplitudes[level] : VibrationEffect.DEFAULT_AMPLITUDE;
                            vibrator.vibrate(VibrationEffect.createOneShot(reset ? longDurations[level] : shortDurations[level], amplitude));
                        }
                    } catch (RuntimeException error) { /* Haptics and audio fail independently. */ }
                    if (sound && !reset && turnAudio != null) turnAudio.play("cube".equals(soundStyle) ? 1 : 0, duration);
                }
            });
        }
        @JavascriptInterface public void stopFeedback() {
            runOnUiThread(new Runnable() { @Override public void run() { stopEffects(); } });
        }
        @JavascriptInterface public void setKeepAwake(final boolean enabled) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    if (enabled && inForeground) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }
            });
        }
        @JavascriptInterface public void setAppearance(final String choice) {
            final String theme = "black".equals(choice) ? "black" : "glass";
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    if (theme.equals(activeTheme)) return;
                    activeTheme = theme;
                    int color = "black".equals(theme) ? Color.BLACK : Color.rgb(17,18,23);
                    getWindow().setStatusBarColor(color);
                    getWindow().setNavigationBarColor(color);
                    if (root != null) root.setBackgroundColor(color);
                    if (web != null) web.setBackgroundColor(color);
                    getPreferences(MODE_PRIVATE).edit().putString("theme", theme).apply();
                }
            });
        }
    }
    private void timerReply(final String id, final JSONObject result) {runOnUiThread(new Runnable(){public void run(){if(web!=null)web.evaluateJavascript("window.TimerNativeResult && window.TimerNativeResult("+JSONObject.quote(id)+","+result.toString()+");",null);}});}
    private void timerError(String id,String message) {try{timerReply(id,new JSONObject().put("error",NativeText.error(message,activeLanguage)));}catch(Exception ignored){}}
    private synchronized void clearDocument(){documentId=null;documentText=null;documentBuffer=null;}
    @Override protected void onActivityResult(final int request,final int result,final Intent data){super.onActivityResult(request,result,data);if(request!=CREATE_DOCUMENT&&request!=OPEN_DOCUMENT)return;final String id=documentId,contents=documentText;clearDocument();if(id==null)return;if(result!=RESULT_OK||data==null||data.getData()==null){try{timerReply(id,new JSONObject().put("canceled",true));}catch(Exception ignored){}return;}final Uri uri=data.getData();fileExecutor.execute(new Runnable(){public void run(){try{if(request==CREATE_DOCUMENT){try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){if(out==null)throw new IOException("Datei nicht erreichbar");out.write(contents.getBytes("UTF-8"));}timerReply(id,new JSONObject().put("saved",true));}else{byte[] bytes;try(InputStream in=getContentResolver().openInputStream(uri);ByteArrayOutputStream out=new ByteArrayOutputStream()){if(in==null)throw new IOException("Datei nicht erreichbar");byte[] b=new byte[16384];int n;while((n=in.read(b))!=-1){if(out.size()+n>MAX_DOCUMENT_BYTES)throw new IOException("Die Datei ist größer als 25 MB");out.write(b,0,n);}bytes=out.toByteArray();}final String text=new String(bytes,"UTF-8");runOnUiThread(new Runnable(){public void run(){sendDocumentChunk(id,text,0);}});}}catch(Exception e){timerError(id,"Datei konnte nicht verarbeitet werden: "+e.getMessage());}}});}
    private void sendDocumentChunk(final String id,final String text,final int offset){if(web==null)return;int end=Math.min(text.length(),offset+16384);if(end<text.length()&&end>offset&&Character.isHighSurrogate(text.charAt(end-1)))end--;final int next=end;final boolean last=end==text.length();web.evaluateJavascript("window.TimerNativeChunk && window.TimerNativeChunk("+JSONObject.quote(id)+","+JSONObject.quote(text.substring(offset,end))+","+last+");",new ValueCallback<String>(){public void onReceiveValue(String ignored){if(!last)sendDocumentChunk(id,text,next);}});}
    private void stopEffects() {
        if (timerSignals != null) timerSignals.stop();
        if (vibrator != null) vibrator.cancel();
        if (turnAudio != null) turnAudio.stop();
    }
    @Override public void onBackPressed() {
        web.evaluateJavascript("window.CFOP ? Boolean(window.CFOP.back()) : false", new ValueCallback<String>() {
            @Override public void onReceiveValue(String result) {
                if (!"true".equals(result)) MainActivity.super.onBackPressed();
            }
        });
    }
    @Override public void onRequestPermissionsResult(int request,String[] permissions,int[] results){super.onRequestPermissionsResult(request,permissions,results);if(request==SmartCubeBle.PERMISSIONS&&smartCube!=null)smartCube.permissionResult();}
    @Override protected void onPause() {
        if(smartCube!=null)smartCube.pause();
        inForeground = false;
        stopEffects();
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (web != null) {
            web.evaluateJavascript("if(window.CFOP) window.CFOP.pause();",null);
            web.onPause();
        }
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        inForeground = true;
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        if (web != null) {
            web.onResume();
            web.evaluateJavascript("if(window.CFOP) window.CFOP.resume();", null);
        }
    }
    @Override protected void onDestroy() {
        if(smartCube!=null)smartCube.close();
        stopEffects();
        if (turnAudio != null) { turnAudio.release(); turnAudio = null; }
        if(timerSignals!=null){timerSignals.release();timerSignals=null;}
        if(timerProvider!=null)timerProvider.cancel();timerExecutor.shutdownNow();fileExecutor.shutdownNow();
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (web != null) { web.removeJavascriptInterface("AndroidBridge"); web.destroy(); web=null; }
        super.onDestroy();
    }
}
