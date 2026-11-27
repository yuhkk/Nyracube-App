package com.nyracube.app;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.ResolveInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;

/** The browser owns authentication/cookies. This app never embeds Google sign-in or copies credentials. */
public final class TutorialBrowser {
 private TutorialBrowser(){}
 public static Intent intentFor(String url,String browserPackage,int color){
  String target=TutorialVideoPolicy.externalDestination(url);if(target==null)throw new IllegalArgumentException("Unsupported player link");
  Intent intent=new Intent(Intent.ACTION_VIEW,Uri.parse(target));intent.addCategory(Intent.CATEGORY_BROWSABLE);
  // The documented Custom Tabs intent protocol; a browser without support opens an ordinary tab.
  Bundle extras=new Bundle();extras.putBinder("android.support.customtabs.extra.SESSION",null);intent.putExtras(extras);
  intent.putExtra("android.support.customtabs.extra.TOOLBAR_COLOR",color);
  intent.putExtra("android.support.customtabs.extra.TITLE_VISIBILITY",1);
  if(browserPackage!=null&&!browserPackage.isEmpty())intent.setPackage(browserPackage);
  return intent;
 }
 public static boolean open(Activity activity,String url,int color){
  if(TutorialVideoPolicy.externalDestination(url)==null)return false;
  String browser=null;
  try{Intent probe=new Intent(Intent.ACTION_VIEW,Uri.parse("https://www.example.com"));probe.addCategory(Intent.CATEGORY_BROWSABLE);ResolveInfo resolved=activity.getPackageManager().resolveActivity(probe,PackageManager.MATCH_DEFAULT_ONLY);if(resolved!=null&&resolved.activityInfo!=null&&!"android".equals(resolved.activityInfo.packageName))browser=resolved.activityInfo.packageName;}catch(Exception ignored){}
  try{Intent intent=intentFor(url,browser,color);intent.putExtra(Intent.EXTRA_REFERRER,Uri.parse("android-app://"+activity.getPackageName()));activity.startActivity(intent);return true;}catch(Exception first){
   // App-link handling may select YouTube, which is still a valid user-controlled playback fallback.
   try{Intent ordinary=new Intent(Intent.ACTION_VIEW,Uri.parse(TutorialVideoPolicy.externalDestination(url)));ordinary.addCategory(Intent.CATEGORY_BROWSABLE);activity.startActivity(ordinary);return true;}catch(Exception ignored){return false;}
  }
 }
}
