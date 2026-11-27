package com.nyracube.app;
public final class TutorialVideoPolicyTest {
 static void check(boolean value){if(!value)throw new AssertionError();}
 public static void main(String[] args){
  String[] ids={"Hs-J-fnXLj4","M-vKaV2NbEo","Vdu271jtEzQ","ReOZZHscIGk","-5rvGrB6gR0","6PSBaxlBqRg","E_eXxDOAGnQ","ZC9nwou59ow","__q-5MwlOiU","KWe4SNIMtrg"};
  for(String id:ids){check(TutorialCatalog.sectionForVideo(id)!=null);check(TutorialCatalog.containsSection(TutorialCatalog.sectionForVideo(id)));check(TutorialCatalog.contains(id));check(TutorialCatalog.title(id).length()>10);}
  for(String id:new String[]{null,"","../index.html","Hs-J-fnXLj5","https://youtube.com"}){check(!TutorialCatalog.contains(id));check(TutorialCatalog.sectionForVideo(id)==null);}
  check("https://com.nyracube.app".equals(TutorialVideoPolicy.origin("com.nyracube.app")));
  for(String app:new String[]{null,"https://evil.com","de/app","x"}){boolean rejected=false;try{TutorialVideoPolicy.origin(app);}catch(IllegalArgumentException e){rejected=true;}check(rejected);}
  check(TutorialVideoPolicy.isEmbed("https://www.youtube-nocookie.com/embed/Hs-J-fnXLj4"));check(!TutorialVideoPolicy.isEmbed("https://youtube.com.evil.com/embed/x"));
  check("https://www.youtube.com/watch?v=Hs-J-fnXLj4".equals(TutorialVideoPolicy.externalDestination("intent://www.youtube.com/watch?v=Hs-J-fnXLj4#Intent;scheme=https;package=com.google.android.youtube;end")));
  check("https://youtu.be/Hs-J-fnXLj4".equals(TutorialVideoPolicy.externalDestination("https://youtu.be/Hs-J-fnXLj4")));
  for(String url:new String[]{"https://accounts.google.com/v3/signin/identifier?continue=https%3A%2F%2Fwww.youtube.com","https://accounts.youtube.com/accounts/SetSID","https://support.google.com/youtube/answer/3037019"})check(url.equals(TutorialVideoPolicy.externalDestination(url)));
  check(!TutorialVideoPolicy.isEmbed("https://accounts.google.com/embed/anything"));
  for(String url:new String[]{"https://accounts.google.com.evil.example/signin","https://support.google.com.evil.example/youtube","https://evil.example@accounts.google.com/signin","http://accounts.google.com","https://accounts.google.com:8443/signin","https://drive.google.com/","https://foo.accounts.google.com/signin",null,"javascript:alert(1)","file:///data/data/com.nyracube.app","http://youtube.com","https://youtube.com.evil.com","https://youtube.com@evil.com","https://evil.com@youtube.com","https://youtube.com:8080/watch","intent://evil.com/watch#Intent;end"})check(TutorialVideoPolicy.externalDestination(url)==null);
  System.out.println("PASS: 10 allowed videos, package origin, safe YouTube/account links and rejected spoof/file/script URLs");
 }
}
