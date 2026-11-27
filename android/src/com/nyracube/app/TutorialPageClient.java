package com.nyracube.app;

import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/** The bundled HTTPS document is served locally; remote frames get no app bridge. */
public final class TutorialPageClient extends WebViewClient {
 public interface Navigation {void openYoutube(String url);}
 private final String pageUrl,appHost;
 private final byte[] html;
 private final Navigation navigation;
 public TutorialPageClient(String url,String host,String document,Navigation handler){pageUrl=url;appHost=host;html=document.getBytes(StandardCharsets.UTF_8);navigation=handler;}
 @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request){
  String url=request.getUrl().toString(),scheme=request.getUrl().getScheme();
  if(pageUrl.equals(url)){
   Map<String,String> headers=new HashMap<String,String>();
   headers.put("Content-Security-Policy","default-src 'none'; script-src 'unsafe-inline' https://www.youtube.com https://s.ytimg.com; style-src 'unsafe-inline'; frame-src https://www.youtube-nocookie.com https://www.youtube.com; img-src data: https://i.ytimg.com; connect-src 'none'; object-src 'none'; base-uri 'none'");
   headers.put("Referrer-Policy","strict-origin-when-cross-origin");headers.put("X-Content-Type-Options","nosniff");
   return new WebResourceResponse("text/html","UTF-8",200,"OK",headers,new ByteArrayInputStream(html));
  }
  if(!appHost.equals(request.getUrl().getHost())&&("https".equals(scheme)||"data".equals(scheme)||"about".equals(scheme)||"blob".equals(scheme)))return null;
  return new WebResourceResponse("text/plain","UTF-8",403,"Forbidden",null,new ByteArrayInputStream(new byte[0]));
 }
 @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){
  String url=request.getUrl().toString();
  if(pageUrl.equals(url))return false;
  if(!request.isForMainFrame()&&(!request.hasGesture()||TutorialVideoPolicy.isEmbed(url)))return false;
  if(request.hasGesture())navigation.openYoutube(url);
  return true;
 }
}
