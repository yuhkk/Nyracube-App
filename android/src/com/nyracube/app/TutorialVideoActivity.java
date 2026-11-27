package com.nyracube.app;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Canvas;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.ColorFilter;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PixelFormat;
import android.graphics.drawable.Drawable;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Bundle;
import android.os.Message;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageButton;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

/** Isolated online player. No JavascriptInterface, file access or app data bridge. */
public final class TutorialVideoActivity extends Activity {
 private FrameLayout root;
 private LinearLayout content;
 private WebView video;
 private View fullscreen;
 private WebChromeClient.CustomViewCallback fullscreenCallback;
 private int normalSystemUi;
 private final List<WebView> popups=new ArrayList<WebView>();

 @Override public void onCreate(Bundle state){
  super.onCreate(state);
  String id=getIntent().getStringExtra("section_id");
  if(!TutorialCatalog.containsSection(id)){finish();return;}
  final boolean english="en".equals(getIntent().getStringExtra("language"));
  boolean black="black".equals(getIntent().getStringExtra("theme"));
  final int background=black?Color.BLACK:Color.rgb(17,18,23);
  setVolumeControlStream(AudioManager.STREAM_MUSIC);
  getWindow().addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
  getWindow().setStatusBarColor(background);getWindow().setNavigationBarColor(background);
  root=new FrameLayout(this);root.setBackgroundColor(background);
  root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener(){@Override public WindowInsets onApplyWindowInsets(View v,WindowInsets insets){if(fullscreen==null)v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());else v.setPadding(0,0,0,0);return insets.consumeSystemWindowInsets();}});
  content=new LinearLayout(this);content.setOrientation(LinearLayout.VERTICAL);
  LinearLayout header=new LinearLayout(this);header.setGravity(android.view.Gravity.CENTER_VERTICAL);header.setPadding(dp(12),0,dp(16),0);
  ImageButton back=new ImageButton(this);back.setBackgroundColor(Color.TRANSPARENT);back.setPadding(dp(10),dp(10),dp(10),dp(10));back.setScaleType(android.widget.ImageView.ScaleType.FIT_CENTER);back.setImageDrawable(new BackArrow());back.setContentDescription(english?"Back":"Zurück");back.setOnClickListener(new View.OnClickListener(){@Override public void onClick(View v){onBackPressed();}});header.addView(back,new LinearLayout.LayoutParams(dp(44),dp(44)));
  TextView title=new TextView(this);title.setText("Nyracube · "+(english&&"tips".equals(id)?"General tips":TutorialCatalog.sectionTitle(id)));title.setTextColor(Color.rgb(241,237,248));title.setTextSize(16);title.setMaxLines(2);title.setPadding(dp(12),0,0,0);header.addView(title,new LinearLayout.LayoutParams(0,-2,1));content.addView(header,new LinearLayout.LayoutParams(-1,dp(60)));
  video=new WebView(this);video.setBackgroundColor(background);configure(video);
  video.setWebChromeClient(new WebChromeClient(){
   @Override public void onShowCustomView(View view,CustomViewCallback callback){if(fullscreen!=null){callback.onCustomViewHidden();return;}fullscreen=view;fullscreenCallback=callback;normalSystemUi=getWindow().getDecorView().getSystemUiVisibility();content.setVisibility(View.GONE);root.addView(view,new FrameLayout.LayoutParams(-1,-1));getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY|View.SYSTEM_UI_FLAG_LAYOUT_STABLE|View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);root.requestApplyInsets();}
   @Override public void onHideCustomView(){exitFullscreen();}
   @Override public boolean onCreateWindow(WebView view,boolean isDialog,boolean isUserGesture,Message result){
    if(!isUserGesture||!(result.obj instanceof WebView.WebViewTransport))return false;
    final WebView popup=new WebView(TutorialVideoActivity.this);configure(popup);popups.add(popup);
    popup.getSettings().setJavaScriptEnabled(false);
    popup.setWebViewClient(new WebViewClient(){private boolean handled;
     private void delegate(String url){if(handled||url==null||"about:blank".equals(url))return;handled=true;popup.stopLoading();openYoutube(url);popup.post(new Runnable(){@Override public void run(){popups.remove(popup);popup.destroy();}});}
     @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){delegate(r.getUrl().toString());return true;}
     @Override public void onPageStarted(WebView v,String url,Bitmap favicon){delegate(url);}
    });
    ((WebView.WebViewTransport)result.obj).setWebView(popup);result.sendToTarget();return true;
   }
  });
  content.addView(video,new LinearLayout.LayoutParams(-1,0,1));root.addView(content,new FrameLayout.LayoutParams(-1,-1));setContentView(root);root.requestApplyInsets();
  try{
   String font=getIntent().getStringExtra("font_size"),fontSize="large".equals(font)?"18px":("compact".equals(font)||"small".equals(font))?"14px":"16px";
   String origin=TutorialVideoPolicy.origin(getPackageName()),pageUrl=origin+"/tutorials/"+id;
   String template=asset(english?"en/video-player.html":"video-player.html");
   String html=template.replace("__BACKGROUND__",black?"#000000":"#111217").replace("__FONT_SIZE__",fontSize).replace("__SECTION_JSON__",playerSection(id,english,getIntent().getStringExtra("video_id"))).replace("__LESSON_STYLE__",asset("learning-content.css")).replace("__LESSON_SCRIPT__",asset("learning-content.js")).replace("__BOOKMARK_SCRIPT__",asset(english?"en/video-bookmarks.js":"video-bookmarks.js")).replace("__APP_ORIGIN_JSON__","\""+origin+"\"");
   video.setWebViewClient(new TutorialPageClient(pageUrl,getPackageName(),html,new TutorialPageClient.Navigation(){@Override public void openYoutube(String url){TutorialVideoActivity.this.openYoutube(url);}}));
   video.loadUrl(pageUrl);
  }catch(Exception e){Toast.makeText(this,english?"The video player could not be opened.":"Der Videoplayer konnte nicht geöffnet werden.",Toast.LENGTH_LONG).show();finish();}
 }
 private String playerSection(String id,boolean english,String selected)throws Exception{org.json.JSONObject section=new org.json.JSONObject(english?translatedSection(id):TutorialCatalog.sectionJson(id));if(selected!=null){if(!id.equals(TutorialCatalog.sectionForVideo(selected)))throw new IllegalArgumentException("Invalid video selection");org.json.JSONArray videos=section.getJSONArray("videos"),filtered=new org.json.JSONArray();for(int i=0;i<videos.length();i++)if(selected.equals(videos.getJSONObject(i).getString("id")))filtered.put(videos.getJSONObject(i));if(filtered.length()!=1)throw new IllegalArgumentException("Missing video");section.put("videos",filtered);section.remove("lesson");}return section.toString();}
 private String translatedSection(String id)throws Exception{org.json.JSONArray sections=new org.json.JSONArray(asset("en/tutorial-sections.json"));for(int i=0;i<sections.length();i++){org.json.JSONObject section=sections.getJSONObject(i);if(id.equals(section.getString("id")))return section.toString();}return TutorialCatalog.sectionJson(id);}
 private void configure(WebView view){WebSettings s=view.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setMediaPlaybackRequiresUserGesture(true);s.setSupportMultipleWindows(true);s.setJavaScriptCanOpenWindowsAutomatically(false);s.setSupportZoom(false);s.setBuiltInZoomControls(false);s.setDisplayZoomControls(false);s.setTextZoom(100);}
 private String asset(String name)throws Exception{InputStream in=getAssets().open(name);try{ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] b=new byte[8192];int n;while((n=in.read(b))!=-1)out.write(b,0,n);return out.toString("UTF-8");}finally{in.close();}}

 private void openYoutube(String url){String target=TutorialVideoPolicy.externalDestination(url);if(target==null)return;boolean english="en".equals(getIntent().getStringExtra("language"));int color="black".equals(getIntent().getStringExtra("theme"))?Color.BLACK:Color.rgb(17,18,23);if(!TutorialBrowser.open(this,target,color))Toast.makeText(this,english?"No browser is available to open this video or sign-in page.":"Kein Browser zum Öffnen des Videos oder der Anmeldung verfügbar.",Toast.LENGTH_LONG).show();}
 private void exitFullscreen(){if(fullscreen==null)return;root.removeView(fullscreen);fullscreen=null;content.setVisibility(View.VISIBLE);getWindow().getDecorView().setSystemUiVisibility(normalSystemUi);WebChromeClient.CustomViewCallback callback=fullscreenCallback;fullscreenCallback=null;if(callback!=null)callback.onCustomViewHidden();root.requestApplyInsets();}
 @Override public void onBackPressed(){if(fullscreen!=null)exitFullscreen();else super.onBackPressed();}
 @Override protected void onPause(){getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);if(video!=null){video.evaluateJavascript("window.setTutorialForeground&&window.setTutorialForeground(false)",null);video.onPause();}exitFullscreen();super.onPause();}
 @Override protected void onResume(){super.onResume();getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);if(video!=null){video.onResume();video.evaluateJavascript("window.setTutorialForeground&&window.setTutorialForeground(true)",null);}}
 @Override protected void onDestroy(){exitFullscreen();for(WebView popup:popups)popup.destroy();popups.clear();if(video!=null){video.evaluateJavascript("window.destroyTutorialPlayer&&window.destroyTutorialPlayer()",null);video.stopLoading();video.loadUrl("about:blank");content.removeView(video);video.destroy();video=null;}super.onDestroy();}
 private int dp(int value){return Math.round(value*getResources().getDisplayMetrics().density);}
 private static final class BackArrow extends Drawable{
  private final Paint paint=new Paint(Paint.ANTI_ALIAS_FLAG);private final Path path=new Path();
  @Override public void draw(Canvas canvas){paint.setColor(Color.rgb(223,215,241));paint.setStyle(Paint.Style.STROKE);paint.setStrokeWidth(1.7f);paint.setStrokeCap(Paint.Cap.ROUND);paint.setStrokeJoin(Paint.Join.ROUND);int save=canvas.save();float size=Math.min(getBounds().width(),getBounds().height());canvas.translate(getBounds().centerX()-size/2,getBounds().centerY()-size/2);canvas.scale(size/24,size/24);path.reset();path.moveTo(11,5);path.lineTo(4,12);path.lineTo(11,19);path.moveTo(4,12);path.lineTo(20,12);canvas.drawPath(path,paint);canvas.restoreToCount(save);}
  @Override public void setAlpha(int alpha){paint.setAlpha(alpha);}@Override public void setColorFilter(ColorFilter filter){paint.setColorFilter(filter);}@Override public int getOpacity(){return PixelFormat.TRANSLUCENT;}@Override public int getIntrinsicWidth(){return 24;}@Override public int getIntrinsicHeight(){return 24;}
 }
}
