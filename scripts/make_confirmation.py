"""Bundle the supplied Nyracube confirmation recording without alteration."""
import shutil, wave
from pathlib import Path
root=Path(__file__).resolve().parents[1]
source=root/'audio-source/Bing_Bestaetigung.wav'
out=root/'android/res/raw/timer_correct.wav'
with wave.open(str(source),'rb') as w:
 assert w.getnchannels()==1 and w.getsampwidth()==2 and w.getframerate()==48000
 assert w.getnframes()==25920 and w.getcomptype()=='NONE'
shutil.copyfile(source,out)
print(out.name, '0.54 s · original PCM, unchanged')
