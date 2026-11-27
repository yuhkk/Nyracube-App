"""Exercise the actual TurnAudio class against a small Android audio test double.

This validates routing/lifecycle decisions, not physical speaker output.
"""
from pathlib import Path
import json, subprocess, tempfile

project = Path(__file__).resolve().parents[1]
stubs = {
 'android/content/Context.java': '''package android.content;
 public class Context {
  public static final String AUDIO_SERVICE="audio";
  public android.content.res.Resources getResources(){return new android.content.res.Resources();}
  public String getPackageName(){return "com.nyracube.app";}
  public Object getSystemService(String name){return new android.media.AudioManager();}
 }''',
 'android/content/res/Resources.java': '''package android.content.res;
 public class Resources {public int getIdentifier(String name,String type,String pkg){return name.equals("cube_click")?1:1000+(name.equals("cube_real")?195:Integer.parseInt(name.substring(10)));}}''',
 'android/media/AudioManager.java': '''package android.media;
 public class AudioManager {public static int mode;public static final int RINGER_MODE_NORMAL=2,RINGER_MODE_VIBRATE=1,RINGER_MODE_SILENT=0;public int getRingerMode(){return mode;}}''',
 'android/media/AudioAttributes.java': '''package android.media;
 public class AudioAttributes {
  public static final int USAGE_MEDIA=1,USAGE_ASSISTANCE_SONIFICATION=13,CONTENT_TYPE_SONIFICATION=4;
  public int usage,content;
  public static class Builder {private AudioAttributes a=new AudioAttributes();public Builder setUsage(int v){a.usage=v;return this;}public Builder setContentType(int v){a.content=v;return this;}public AudioAttributes build(){return a;}}
 }''',
 'android/media/SoundPool.java': '''package android.media;
 public class SoundPool {
  public static SoundPool last;public java.util.ArrayList<Integer> loaded=new java.util.ArrayList<Integer>();public AudioAttributes attrs;public int plays,stops,samplePlayed;public float rate,volume;public boolean released;public OnLoadCompleteListener listener;
  public interface OnLoadCompleteListener {void onLoadComplete(SoundPool pool,int id,int status);}
  public static class Builder {private AudioAttributes a;public Builder setMaxStreams(int n){return this;}public Builder setAudioAttributes(AudioAttributes v){a=v;return this;}public SoundPool build(){last=new SoundPool();last.attrs=a;return last;}}
  public void setOnLoadCompleteListener(OnLoadCompleteListener v){listener=v;}
  public int load(android.content.Context context,int id,int priority){loaded.add(id+6);return id+6;}
  public int play(int sample,float left,float right,int priority,int loop,float r){if(released)throw new IllegalStateException();plays++;samplePlayed=sample;rate=r;volume=left;return plays;}
  public void stop(int stream){stops++;}public void release(){released=true;}
  public void complete(int status){for(int id:new java.util.ArrayList<Integer>(loaded))completeSample(id,status);}public void completeSample(int id,int status){listener.onLoadComplete(this,id,status);}
 }''',
 'com/nyracube/app/AudioPolicyTest.java': '''package com.nyracube.app;
 import android.content.Context;import android.media.*;
 public final class AudioPolicyTest {
  static void check(boolean value,String message){if(!value)throw new AssertionError(message);}
  public static void main(String[] args)throws Exception{
   Context context=new Context();TurnAudio audio=new TurnAudio(context);SoundPool pool=SoundPool.last;
   check(pool.attrs.usage==AudioAttributes.USAGE_MEDIA,"media volume");pool.complete(0);
   for(int mode=0;mode<3;mode++){AudioManager.mode=mode;audio.play(1,500);check(pool.plays==mode+1,"all ringer modes allow media turns");}
   for(double duration:new double[]{75,99.3,180,195,300,500,504,1231.2,2160}){audio.play(1,duration);double length=pool.samplePlayed-1006;check(Math.abs(length/pool.rate-duration)<.001,"prepared sample/rate must exactly match rotation duration: "+duration);check(pool.rate>=.5&&pool.rate<=2,"valid rate");}
   audio.play(0,2160);float gain=pool.volume;check(pool.samplePlayed==7&&pool.rate==1,"optional click stays short");
   audio.play(1,504);check(pool.samplePlayed==1510&&pool.rate==1&&pool.volume==gain,"default autoplay keeps prepared pitch and equal gain");
   audio.play(99,500);check(pool.samplePlayed==7,"invalid style safely defaults");
   int count=pool.plays;audio.stop();check(pool.stops>0,"stop cancels stream");audio.release();audio.play(1,500);pool.complete(0);check(pool.plays==count,"release and late callbacks stay silent");
   TurnAudio pending=new TurnAudio(context);SoundPool delayed=SoundPool.last;pending.play(1,500);delayed.completeSample(7,0);check(delayed.plays==0,"wait for selected length");delayed.completeSample(1506,0);check(delayed.plays==1&&delayed.samplePlayed==1506,"queued target sample plays once");pending.release();
   TurnAudio switched=new TurnAudio(context);SoundPool p=SoundPool.last;switched.play(1,500);switched.play(0,500);p.complete(0);check(p.plays==1&&p.samplePlayed==7,"changing selection drops old pending sound");switched.release();
   TurnAudio canceled=new TurnAudio(context);p=SoundPool.last;canceled.play(1,500);canceled.stop();p.complete(0);check(p.plays==0,"pause/end cancels pending decode");canceled.release();
   TurnAudio stale=new TurnAudio(context);p=SoundPool.last;stale.play(1,500);Thread.sleep(275);p.complete(0);check(p.plays==0,"stale sounds are discarded");stale.release();
   TurnAudio failed=new TurnAudio(context);p=SoundPool.last;failed.play(1,500);p.completeSample(1506,1);check(p.plays==0,"decode failure is silent");p.completeSample(7,0);failed.play(0,500);check(p.plays==1&&p.samplePlayed==7,"other sample remains usable");failed.release();
   System.out.println("PASS: duration/rate matches 75–2160ms and fractional turns; prepared default tempos; media volume; equal gain; optional short click; selection/loading/end/stop/release lifecycle");
  }
 }'''
}
with tempfile.TemporaryDirectory(prefix='cfop-audio-') as temp:
    temp = Path(temp)
    files = []
    for name, content in stubs.items():
        f = temp / name
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(content)
        files.append(str(f))
    compiler = project / '.toolcache/ecj-3.38.0.jar'
    subprocess.run(['java','-jar',str(compiler),'-source','1.8','-target','1.8','-d',str(temp/'classes'),*files,str(project/'android/src/com/nyracube/app/TurnAudio.java')],check=True,text=True)
    result = subprocess.run(['java','-cp',str(temp/'classes'),'com.nyracube.app.AudioPolicyTest'],check=True,capture_output=True,text=True)
    native = (project/'android/src/com/nyracube/app/MainActivity.java').read_text()
    assert 'setVolumeControlStream(AudioManager.STREAM_MUSIC)' in native
    assert 'getRingerMode' not in native
    print(json.dumps({'version':'3.2.1','passed':True,'tested_actual_audio_class':True,'android_audio_api':'test double','physical_speaker_tested':False,'checks':result.stdout.strip()}))
