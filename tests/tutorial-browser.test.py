"""Execute the actual browser fallback and URL policy with Android intent doubles.
This verifies delegation, not a real Android browser or YouTube authentication.
"""
from pathlib import Path
import json,os,subprocess,tempfile
root=Path(__file__).resolve().parents[1]
stubs={
'android/net/Uri.java':'''package android.net;public class Uri{final String text;private Uri(String t){if(t==null)throw new NullPointerException();text=t;}public static Uri parse(String t){return new Uri(t);}public String toString(){return text;}}''',
'android/os/Bundle.java':'''package android.os;public class Bundle{public java.util.Map<String,Object> values=new java.util.HashMap<String,Object>();public void putBinder(String key,Object value){values.put(key,value);}}''',
'android/content/Intent.java':'''package android.content;public class Intent{public static final String ACTION_VIEW="view",CATEGORY_BROWSABLE="browsable",EXTRA_REFERRER="referrer";public String action,pkg,category;public android.net.Uri data;public java.util.Map<String,Object> extras=new java.util.HashMap<String,Object>();public Intent(String a,android.net.Uri d){action=a;data=d;}public Intent addCategory(String c){category=c;return this;}public Intent setPackage(String p){pkg=p;return this;}public Intent putExtras(android.os.Bundle b){extras.putAll(b.values);return this;}public Intent putExtra(String k,int v){extras.put(k,v);return this;}public Intent putExtra(String k,android.net.Uri v){extras.put(k,v);return this;}}''',
'android/content/pm/ActivityInfo.java':'package android.content.pm;public class ActivityInfo{public String packageName;}',
'android/content/pm/ResolveInfo.java':'package android.content.pm;public class ResolveInfo{public ActivityInfo activityInfo;}',
'android/content/pm/PackageManager.java':'''package android.content.pm;public class PackageManager{public static final int MATCH_DEFAULT_ONLY=1;public String browser="test.browser";public ResolveInfo resolveActivity(android.content.Intent i,int f){if(browser==null)return null;ResolveInfo r=new ResolveInfo();r.activityInfo=new ActivityInfo();r.activityInfo.packageName=browser;return r;}}''',
'android/app/Activity.java':'''package android.app;public class Activity{public android.content.pm.PackageManager pm=new android.content.pm.PackageManager();public java.util.List<android.content.Intent> opened=new java.util.ArrayList<android.content.Intent>();public boolean failFirst,failAll;public android.content.pm.PackageManager getPackageManager(){return pm;}public String getPackageName(){return "com.nyracube.app";}public void startActivity(android.content.Intent intent){opened.add(intent);if(failAll||failFirst&&opened.size()==1)throw new IllegalStateException("not supported");}}''',
'com/nyracube/app/BrowserTest.java':'''package com.nyracube.app;
import android.app.Activity;import android.content.Intent;
public class BrowserTest{static void check(boolean b,String message){if(!b)throw new AssertionError(message);}public static void main(String[]args){
 String video="https://www.youtube.com/watch?v=-5rvGrB6gR0&t=83s",account="https://accounts.google.com/v3/signin/identifier";
 for(String url:new String[]{video,account,"https://support.google.com/youtube/answer/3037019"}){Activity a=new Activity();check(TutorialBrowser.open(a,url,0xff111217),"open supported player/account link");Intent i=a.opened.get(0);check(i.action.equals(Intent.ACTION_VIEW)&&i.data.toString().equals(url),"keep destination and timestamp");check(i.pkg.equals("test.browser"),"use browser rather than forcing embedded sign-in");check(i.extras.containsKey("android.support.customtabs.extra.SESSION"),"request the documented Custom Tab protocol");check(i.extras.get(Intent.EXTRA_REFERRER).toString().equals("android-app://com.nyracube.app"),"app referrer");}
 Activity fail=new Activity();fail.failFirst=true;check(TutorialBrowser.open(fail,video,0),"ordinary user-controlled fallback");check(fail.opened.size()==2&&fail.opened.get(1).pkg==null,"ordinary handler gets the same URL");
 Activity none=new Activity();none.failAll=true;check(!TutorialBrowser.open(none,video,0),"no browser returns failure for visible error");
 Activity bad=new Activity();for(String url:new String[]{null,"javascript:alert(1)","file:///data/private","https://accounts.google.com.evil.example/login","https://evil.example@accounts.google.com/login","http://www.youtube.com/watch"})check(!TutorialBrowser.open(bad,url,0),"reject untrusted URL before opening");check(bad.opened.size()==0,"untrusted links never open");
 System.out.println("PASS real TutorialBrowser: account/player delegation, original timestamp, Custom Tab extras, fallback, missing browser and URL guards");}}
'''
}
with tempfile.TemporaryDirectory(prefix='nyra-browser-') as folder:
 folder=Path(folder);files=[]
 for name,text in stubs.items():
  f=folder/name;f.parent.mkdir(parents=True,exist_ok=True);f.write_text(text);files.append(str(f))
 sources=[root/'android/src/com/nyracube/app'/n for n in ['TutorialBrowser.java','TutorialVideoPolicy.java']]
 compiler=Path(os.environ.get('NYRACUBE_ANDROID_TOOLS',str(root/'.toolcache')))/'ecj-3.38.0.jar'
 r=subprocess.run(['java','-jar',str(compiler),'-nowarn','-source','1.8','-target','1.8','-d',str(folder/'classes'),*files,*map(str,sources)],capture_output=True,text=True)
 if r.returncode:raise RuntimeError(r.stdout+r.stderr)
 r=subprocess.run(['java','-cp',str(folder/'classes'),'com.nyracube.app.BrowserTest'],check=True,capture_output=True,text=True);print(r.stdout.strip())
 (root/'validation/tutorial-browser-3.9.1.json').write_text(json.dumps({'version':'3.9.1','passed':True,'actual_native_browser_helper':True,'scope':'Android Intent/Activity doubles; physical browser, Google sign-in and YouTube verification not tested','checks':r.stdout.strip()},indent=2))
