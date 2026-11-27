"""Exercise the actual offline Android solver and independently verify its outputs."""
from pathlib import Path
import subprocess,sys
ROOT=Path(__file__).resolve().parents[1]
out=ROOT/'build/practice-native-test'
subprocess.run(['node','tests/cfop-practice.test.cjs'],cwd=ROOT,check=True)
subprocess.run([sys.executable,'tests/timer-native.test.py','--output',str(out)],cwd=ROOT,check=True)
subprocess.run(['java','-Xmx1g','-Dcfop.raw='+str(ROOT/'android/res/raw'),'-cp',str(out/'classes')+':'+str(ROOT/'.toolcache/json-20240303.jar'),'PracticeProbe',str(ROOT/'build/practice-native-input.json'),str(out/'case-scrambles.json')],check=True)
subprocess.run(['node','tests/verify-practice-scrambles.cjs',str(ROOT/'build/practice-native-input.json'),str(out/'case-scrambles.json')],cwd=ROOT,check=True)
