package com.nyracube.app;
import java.net.URI;

/** Pure URL rules, independently testable without Android or a network. */
public final class TutorialVideoPolicy {
 private TutorialVideoPolicy(){}
 public static String origin(String appId){if(appId==null||!appId.matches("[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+"))throw new IllegalArgumentException("Invalid app ID");return "https://"+appId;}
 public static boolean youtubeHost(String host){if(host==null)return false;String h=host.toLowerCase(java.util.Locale.ROOT);return h.equals("youtube.com")||h.endsWith(".youtube.com")||h.equals("youtube-nocookie.com")||h.endsWith(".youtube-nocookie.com")||h.equals("youtu.be");}
 public static boolean accountHost(String host){return "accounts.google.com".equalsIgnoreCase(host)||"accounts.youtube.com".equalsIgnoreCase(host);}
 public static String externalDestination(String url){
  try{URI u=new URI(url);String scheme=u.getScheme(),host=u.getHost();
   if((!youtubeHost(host)&&!accountHost(host)&&!"support.google.com".equalsIgnoreCase(host))||u.getUserInfo()!=null||(u.getPort()!=-1&&u.getPort()!=443))return null;
   if("https".equalsIgnoreCase(scheme))return u.toASCIIString();
   if("intent".equalsIgnoreCase(scheme))return new URI("https",null,host,-1,u.getPath(),u.getQuery(),null).toASCIIString();
  }catch(Exception ignored){}return null;
 }
 public static boolean isEmbed(String url){try{URI u=new URI(url);return "https".equals(u.getScheme())&&youtubeHost(u.getHost())&&u.getPath()!=null&&u.getPath().startsWith("/embed/");}catch(Exception ignored){return false;}}
}
