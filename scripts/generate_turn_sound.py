"""Prepare a dry high click and the user-recorded cube, matched for event loudness.
Requires FFmpeg. No friction layer, added ratchets, compression or pitch shifting.
"""
from pathlib import Path
from array import array
import hashlib, json, math, re, subprocess, sys, tempfile, wave

ROOT = Path(__file__).resolve().parents[1]
RATE = 48000
TARGET = -35.0
SOURCE = ROOT / 'audio-source/audiomass-output.mp3'

def write_wav(path, samples):
    pcm = array('h', [round(max(-1., min(1., v)) * 32767) for v in samples])
    if sys.byteorder != 'little': pcm.byteswap()
    with wave.open(str(path), 'wb') as output:
        output.setnchannels(1)
        output.setsampwidth(2)
        output.setframerate(RATE)
        output.writeframes(pcm.tobytes())

def measure(path):
    result = subprocess.run(['ffmpeg','-hide_banner','-nostdin','-i',str(path),'-af',
        'adelay=400,apad=whole_dur=1.3,ebur128=peak=true','-f','null','-'],check=True,capture_output=True,text=True)
    momentary = [float(v) for v in re.findall(r'\bM:\s*(-?\d+\.\d+)', result.stderr)]
    peak = float(re.findall(r'\bPeak:\s*(-?\d+\.\d+)\s*dBFS', result.stderr)[-1])
    return {'momentary_lufs': max(momentary), 'true_peak_dbfs': peak}

def fade(samples, attack_ms, release_ms):
    samples = list(samples)
    mean = sum(samples)/len(samples)
    samples = [v-mean for v in samples]
    for i in range(round(RATE*attack_ms/1000)):
        samples[i] *= i/(RATE*attack_ms/1000)
    for i in range(round(RATE*release_ms/1000)):
        samples[-i-1] *= i/(RATE*release_ms/1000)
    return samples

# Only the higher resonance from the old sound, as one dry click.
click = [math.exp(-i/RATE*190)*math.sin(2*math.pi*2870*i/RATE)
         for i in range(round(RATE*.055))]
click = fade(click, .4, 3.)
decoded = subprocess.run(['ffmpeg','-v','error','-nostdin','-i',str(SOURCE),'-ac','1',
    '-ar',str(RATE),'-f','f32le','-'],check=True,capture_output=True).stdout
recording = array('f');recording.frombytes(decoded)
if sys.byteorder != 'little': recording.byteswap()
# Full turn impulse; remove only the quiet lead-in and trailing room noise.
cube = fade(recording[round(.585*RATE):round(.780*RATE)],1.,5.)
assets = ROOT/'android/res/raw';assets.mkdir(parents=True,exist_ok=True)
report = {'version':'1.2.2','method':'BS.1770 K-weighted maximum 400ms momentary loudness, isolated events padded equally',
          'source_sha256':hashlib.sha256(SOURCE.read_bytes()).hexdigest(),'source_crop_seconds':[.585,.780],
          'playback_rate':1.,'target_lufs':TARGET,'sounds':{}}
with tempfile.TemporaryDirectory(prefix='cfop-match-') as temp:
    for name, samples in [('click',click),('cube',cube)]:
        test=Path(temp)/(name+'.wav');write_wav(test,samples);before=measure(test)
        gain=10**((TARGET-before['momentary_lufs'])/20)
        assert max(abs(v*gain) for v in samples)<1., 'Normalizing would clip'
        target=assets/('cube_click.wav' if name=='click' else 'cube_real.wav')
        write_wav(target,[v*gain for v in samples]);after=measure(target)
        assert abs(after['momentary_lufs']-TARGET)<=.2,after
        assert after['true_peak_dbfs']<-1.,after
        report['sounds'][name]={**after,'duration_seconds':len(samples)/RATE,'gain_db':20*math.log10(gain),
            'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'clipping':False}
assert abs(report['sounds']['click']['momentary_lufs']-report['sounds']['cube']['momentary_lufs'])<=.2
obsolete=assets/'cube_turn.wav'
if obsolete.exists():obsolete.unlink()
(ROOT/'validation/audio.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
