"""Actual Android feedback classes with small API doubles, plus PCM validity."""
import ast, json, subprocess, tempfile, wave, struct
from pathlib import Path
project=Path(__file__).resolve().parents[1]
tree=ast.parse((project/'tests/native-audio.test.py').read_text())
stubs=ast.literal_eval(next(n.value for n in tree.body if isinstance(n,ast.Assign) and any(isinstance(t,ast.Name) and t.id=='stubs' for t in n.targets)))
stubs.pop('com/nyracube/app/AudioPolicyTest.java')
stubs['android/content/res/Resources.java']='''package android.content.res; public class Resources {public int getIdentifier(String name,String type,String pkg){return name.equals("timer_correct")?4:name.equals("timer_beep")?1:name.equals("timer_eight")?2:3;}}'''
stubs['android/media/AudioAttributes.java']=stubs['android/media/AudioAttributes.java'].replace('CONTENT_TYPE_SONIFICATION=4','CONTENT_TYPE_SPEECH=1,CONTENT_TYPE_SONIFICATION=4')
stubs['android/media/SoundPool.java']=stubs['android/media/SoundPool.java'].replace('public void stop(int stream)', 'public void autoPause(){stops++;}public void stop(int stream)')
stubs['android/os/VibrationEffect.java']='''package android.os;public class VibrationEffect {public static final int DEFAULT_AMPLITUDE=-1;public long duration;public int amplitude,repeat;public long[] times;public int[] amplitudes;public static VibrationEffect createOneShot(long ms,int amplitude){VibrationEffect e=new VibrationEffect();e.duration=ms;e.amplitude=amplitude;return e;}public static VibrationEffect createWaveform(long[] times,int[] amplitudes,int repeat){VibrationEffect e=new VibrationEffect();e.times=times;e.amplitudes=amplitudes;e.repeat=repeat;return e;}}'''
stubs['com/nyracube/app/AnswerFeedbackTest.java']='''package com.nyracube.app;import android.os.VibrationEffect;import android.media.*;public class AnswerFeedbackTest {static void check(boolean v,String m){if(!v)throw new AssertionError(m);}public static void main(String[] args){for(int level=1;level<=3;level++)for(boolean control:new boolean[]{false,true}){VibrationEffect yes=AnswerHaptics.create(true,level,control),no=AnswerHaptics.create(false,level,control);check(yes.duration>0&&yes.duration<=30,"correct: one short pulse");check(no.times.length==4&&no.times[1]>0&&no.times[2]==55&&no.times[3]==no.times[1],"wrong: two separate pulses");check(no.amplitudes[0]==0&&no.amplitudes[2]==0&&no.repeat==-1,"finite with silent gap");check(yes.amplitude==(control?new int[]{0,55,125,220}[level]:-1),"strength/amplitude fallback");}TimerSignals signals=new TimerSignals(new android.content.Context());SoundPool p=SoundPool.last;check(p.attrs.usage==AudioAttributes.USAGE_MEDIA,"media stream");signals.play("correct");check(p.plays==0,"unloaded sample silent");p.complete(0);signals.play("correct");check(p.samplePlayed==10&&p.plays==1&&p.volume>0,"confirmation routes to its actual sample");signals.play("eight");check(p.samplePlayed==8,"inspection cue preserved");signals.play("invalid");check(p.plays==2,"unknown silent");signals.stop();check(p.stops==1,"pause stops audio");signals.release();signals.play("correct");p.complete(0);check(p.plays==2,"release and late callbacks silent");System.out.println("PASS: distinct answer patterns at all strengths; hardware fallback; independent short confirmation sample; inspection and audio lifecycle preserved");}}'''
with tempfile.TemporaryDirectory(prefix='cfop-answer-') as t:
 t=Path(t);files=[]
 for name,content in stubs.items():
  f=t/name;f.parent.mkdir(parents=True,exist_ok=True);f.write_text(content);files.append(str(f))
 files.extend(str(project/'android/src/com/nyracube/app'/f) for f in ['AnswerHaptics.java','TimerSignals.java'])
 subprocess.run(['java','-jar',str(project/'.toolcache/ecj-3.38.0.jar'),'-source','1.8','-target','1.8','-d',str(t/'classes'),*files],check=True,capture_output=True,text=True)
 result=subprocess.run(['java','-cp',str(t/'classes'),'com.nyracube.app.AnswerFeedbackTest'],check=True,capture_output=True,text=True)
 recording=project/'audio-source/Bing_Bestaetigung.wav'
 assert (project/'android/res/raw/timer_correct.wav').read_bytes()==recording.read_bytes(), 'The bundled confirmation must match the supplied recording exactly'
 with wave.open(str(recording),'rb') as w:
  assert w.getnchannels()==1 and w.getsampwidth()==2 and w.getframerate()==48000
  duration=w.getnframes()/w.getframerate();assert duration==.54
  samples=struct.unpack('<'+'h'*w.getnframes(),w.readframes(w.getnframes()));assert max(abs(x) for x in samples)==23197
 native=(project/'android/src/com/nyracube/app/MainActivity.java').read_text()
 assert 'if (correct && sound && timerSignals != null) timerSignals.play("correct")' in native
 assert 'if (strength > 0 && enabled && vibrator != null && vibrator.hasVibrator())' in native
 print(json.dumps({'version':'3.4.0','passed':True,'actual_native_classes':True,'physical_hardware_tested':False,'checks':result.stdout.strip(),'confirmation_pcm_seconds':duration,'user_recording_byte_identical':True}))
