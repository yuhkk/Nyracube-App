"""Prepare pitch-preserving cube sounds for the animation's standard durations.

FFmpeg with librubberband is needed only to regenerate the included assets.
Fractional remaining turns use a nearby prepared sample with a small rate correction.
"""
from pathlib import Path
from array import array
import hashlib,json,math,re,subprocess,sys,tempfile,wave

ROOT=Path(__file__).resolve().parents[1]
RATE=48000
DURATIONS=sorted(set([75,108,144,195,300,500]+list(range(180,2161,36))))
TARGET=-35.
def measure(path):
    r=subprocess.run(['ffmpeg','-hide_banner','-nostdin','-i',str(path),'-af','adelay=400,apad=whole_dur=3,ebur128=peak=true','-f','null','-'],capture_output=True,text=True,check=True)
    return max(float(x) for x in re.findall(r'\bM:\s*(-?\d+\.\d+)',r.stderr)),float(re.findall(r'\bPeak:\s*(-?\d+\.\d+)\s*dBFS',r.stderr)[-1])
report={'version':'1.2.3','method':'Rubber Band pitch-preserving time stretch, exact PCM frame count, matched maximum momentary loudness','sample_rate':RATE,'target_lufs':TARGET,'variants':[]}
assets=ROOT/'android/res/raw'
with tempfile.TemporaryDirectory(prefix='cfop-duration-') as temp:
    for duration in DURATIONS:
        if duration==195:
            path=assets/'cube_real.wav'
        else:
            path=assets/f'cube_real_{duration:05d}.wav'
            raw=Path(temp)/'stretch.wav'
            # Padding gives the transient detector sufficient trailing context.
            subprocess.run(['ffmpeg','-v','error','-nostdin','-y','-i',str(assets/'cube_real.wav'),'-af',
                f'apad=pad_dur=0.3,rubberband=tempo={195/duration:.12f}:pitch=1:transients=mixed:detector=percussive:window=short,apad=whole_dur={duration/1000},atrim=duration={duration/1000}',
                '-ar',str(RATE),'-ac','1','-c:a','pcm_s16le',str(raw)],check=True)
            with wave.open(str(raw),'rb') as w:
                pcm=array('h');pcm.frombytes(w.readframes(w.getnframes()))
            if sys.byteorder!='little':pcm.byteswap()
            assert len(pcm)==round(duration*RATE/1000)
            samples=[v/32768 for v in pcm]
            # Keep endpoints quiet after stretching.
            edge=min(round(RATE*.002),len(samples)//10)
            for i in range(edge):samples[i]*=i/edge;samples[-i-1]*=i/edge
            def write(gain):
                data=array('h',[round(v*gain*32767) for v in samples])
                if sys.byteorder!='little':data.byteswap()
                with wave.open(str(path),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(RATE);w.writeframes(data.tobytes())
            write(1.);loudness,peak=measure(path)
            gain=10**((TARGET-loudness)/20)
            assert max(abs(v*gain) for v in samples)<.98,(duration,'would clip')
            write(gain)
        loudness,peak=measure(path)
        assert abs(loudness-TARGET)<=.2,(duration,loudness)
        assert peak<-1.,(duration,peak)
        with wave.open(str(path),'rb') as w:assert w.getnframes()==duration*48
        report['variants'].append({'duration_ms':duration,'file':path.name,'momentary_lufs':loudness,'true_peak_dbfs':peak,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()})
(ROOT/'validation/timed-audio.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps({'variants':len(DURATIONS),'minimum_ms':min(DURATIONS),'maximum_ms':max(DURATIONS),'total_bytes':sum((assets/v['file']).stat().st_size for v in report['variants'])}))
