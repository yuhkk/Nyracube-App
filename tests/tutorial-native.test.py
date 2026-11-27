"""Execute the production WebViewClient against Android request/response doubles.

Regression: data: documents used to be intercepted with HTTP 403. Actual WebView
rendering and device media output are outside this JVM test's scope.
"""
from pathlib import Path
import json,subprocess,tempfile,os

project=Path(__file__).resolve().parents[1]
stubs={
 'android/net/Uri.java':'''package android.net;public class Uri {private String text;private java.net.URI uri;private Uri(String s){text=s;uri=java.net.URI.create(s);}public static Uri parse(String s){return new Uri(s);}public String getHost(){return uri.getHost();}public String getScheme(){return uri.getScheme();}public String toString(){return text;}}''',
 'android/webkit/WebView.java':'package android.webkit;public class WebView {}',
 'android/webkit/WebResourceRequest.java':'package android.webkit;public interface WebResourceRequest {android.net.Uri getUrl();boolean isForMainFrame();boolean hasGesture();}',
 'android/webkit/WebViewClient.java':'package android.webkit;public class WebViewClient {public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){return null;}public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return false;}}',
 'android/webkit/WebResourceResponse.java':'''package android.webkit;public class WebResourceResponse {public String mime,encoding;public int status;public java.util.Map<String,String> headers;public java.io.InputStream data;public WebResourceResponse(String m,String e,int s,String reason,java.util.Map<String,String> h,java.io.InputStream d){mime=m;encoding=e;status=s;headers=h;data=d;}}''',
 'com/nyracube/app/TutorialClientTest.java':'''package com.nyracube.app;
import android.net.Uri;import android.webkit.*;
public class TutorialClientTest {
 static String opened;
 static WebResourceRequest request(final String url,final boolean main,final boolean gesture){return new WebResourceRequest(){public Uri getUrl(){return Uri.parse(url);}public boolean isForMainFrame(){return main;}public boolean hasGesture(){return gesture;}};}
 static void check(boolean v,String m){if(!v)throw new AssertionError(m);}
 public static void main(String[] args)throws Exception{
  String page="https://com.nyracube.app/tutorials/cross";TutorialPageClient client=new TutorialPageClient(page,"com.nyracube.app","<html>Deutsch · Cross</html>",new TutorialPageClient.Navigation(){public void openYoutube(String url){opened=url;}});
  WebResourceResponse doc=client.shouldInterceptRequest(null,request(page,true,false));check(doc!=null&&doc.status==200,"bundled HTTPS document must load, not fail with 403");check(doc.mime.equals("text/html")&&doc.encoding.equals("UTF-8"),"HTML response");check(new String(doc.data.readAllBytes(),"UTF-8").contains("Deutsch"),"exact local document");check(doc.headers.get("Referrer-Policy").equals("strict-origin-when-cross-origin"),"referer kept");check(doc.headers.get("Content-Security-Policy").contains("frame-src https://www.youtube-nocookie.com https://www.youtube.com"),"official iframe sources");
  for(String url:new String[]{"https://www.youtube-nocookie.com/embed/Hs-J-fnXLj4","https://www.youtube.com/iframe_api","https://i.ytimg.com/vi/Hs-J-fnXLj4/hqdefault.jpg","https://rr1.googlevideo.com/videoplayback","data:text/html;charset=utf-8;base64,PGh0bWw+","data:image/png;base64,AA==","about:blank","blob:https://www.youtube.com/token"})check(client.shouldInterceptRequest(null,request(url,false,false))==null,"allowed web resource: "+url);
  for(String url:new String[]{"file:///data/data/com.nyracube.app","content://settings/secure","http://www.youtube.com/iframe_api","https://com.nyracube.app/other","https://com.nyracube.app/tutorials/../cross"})check(client.shouldInterceptRequest(null,request(url,false,false)).status==403,"blocked private or cleartext resource");
  check(!client.shouldOverrideUrlLoading(null,request(page,true,false)),"local navigation remains local");check(!client.shouldOverrideUrlLoading(null,request("https://www.youtube-nocookie.com/embed/Hs-J-fnXLj4",false,true)),"embedded video stays inside app");check(!client.shouldOverrideUrlLoading(null,request("https://www.youtube.com/iframe_api",false,false)),"iframe resources stay inside app");
  check(client.shouldOverrideUrlLoading(null,request("https://www.youtube.com/watch?v=Hs-J-fnXLj4",true,true)),"official player external link handled");check(opened.contains("/watch?v="),"only player navigation delegated");check(client.shouldOverrideUrlLoading(null,request("https://accounts.google.com/v3/signin/identifier",true,true)),"account link leaves embedded view");check(opened.startsWith("https://accounts.google.com/"),"account link delegated to browser helper");opened=null;client.shouldOverrideUrlLoading(null,request("https://www.youtube.com/watch?v=Hs-J-fnXLj4",true,false));check(opened==null,"no silent external navigation");
  for(String id:new String[]{"cross","f2l","oll","pll","tips"})check(TutorialCatalog.containsSection(id)&&TutorialCatalog.sectionJson(id).contains("videos"),"all five inline video pages available");check(!TutorialCatalog.containsSection("../cross"),"section allowlist");
  System.out.println("PASS: actual TutorialPageClient serves HTTPS document; data/blob/YouTube resources pass; private resources blocked; native navigation stays in app; five sections allowed");
 }
}'''
}
with tempfile.TemporaryDirectory(prefix='nyra-video-client-') as temporary:
 temp=Path(temporary);files=[]
 for name,content in stubs.items():
  file=temp/name;file.parent.mkdir(parents=True,exist_ok=True);file.write_text(content);files.append(str(file))
 files.append(str(project/'tests/TutorialVideoPolicyTest.java'))
 sources=[str(project/'android/src/com/nyracube/app'/n) for n in ['TutorialPageClient.java','TutorialVideoPolicy.java','TutorialCatalog.java']]
 result=subprocess.run(['java','-jar',str(Path(os.environ.get('NYRACUBE_ANDROID_TOOLS',str(project/'.toolcache')))/'ecj-3.38.0.jar'),'-nowarn','-source','1.8','-target','1.8','-d',str(temp/'classes'),*files,*sources],capture_output=True,text=True)
 if result.returncode:raise RuntimeError(result.stdout+result.stderr)
 result=subprocess.run(['java','-cp',str(temp/'classes'),'com.nyracube.app.TutorialClientTest'],check=True,capture_output=True,text=True)
 print(result.stdout.strip())
 subprocess.run(['java','-cp',str(temp/'classes'),'com.nyracube.app.TutorialVideoPolicyTest'],check=True)
 (project/'validation/tutorial-native-3.9.1.json').write_text(json.dumps({'version':'3.9.1','passed':True,'test':result.stdout.strip(),'scope':'actual request client executed against Android API doubles; no physical WebView/media claim'},indent=2))
