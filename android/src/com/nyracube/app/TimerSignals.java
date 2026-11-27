package com.nyracube.app;
import android.content.Context;import android.media.AudioAttributes;import android.media.SoundPool;import java.util.*;
/** Short trainer confirmation and inspection cues use media volume independently of turn sounds. */
public final class TimerSignals {
 private final SoundPool pool;private final Map<String,Integer> samples=new HashMap<String,Integer>();private final Set<Integer> ready=new HashSet<Integer>();private boolean released;
 public TimerSignals(Context context){pool=new SoundPool.Builder().setMaxStreams(1).setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build()).build();pool.setOnLoadCompleteListener(new SoundPool.OnLoadCompleteListener(){public void onLoadComplete(SoundPool p,int id,int status){if(status==0&&!released)ready.add(id);}});for(String name:new String[]{"beep","eight","twelve","correct"}){int res=context.getResources().getIdentifier("timer_"+name,"raw",context.getPackageName());if(res!=0)samples.put(name,pool.load(context,res,1));}}
 public void play(String kind){Integer id=samples.get(kind);if(!released&&id!=null&&ready.contains(id))pool.play(id,.65f,.65f,1,0,1f);}
 public void stop(){if(!released)pool.autoPause();}
 public void release(){released=true;pool.release();}
}
