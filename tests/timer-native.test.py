"""Run the real Android TimerProvider under JVM test doubles for Context/resources.

No random-state generator is mocked. Requires the setup_android_tools compiler;
uses a checksum-verified org.json test dependency (not included in the APK).
"""
from pathlib import Path
import subprocess,urllib.request,hashlib,json,argparse
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--output',type=Path,default=ROOT/'build/timer-native-test');args=p.parse_args()
out=args.output.resolve();out.mkdir(parents=True,exist_ok=True)
jar=ROOT/'.toolcache/json-20240303.jar';url='https://repo.maven.apache.org/maven2/org/json/json/20240303/json-20240303.jar'
if not jar.exists():
 data=urllib.request.urlopen(url,timeout=45).read();expected=urllib.request.urlopen(url+'.sha1',timeout=30).read().decode().strip();assert hashlib.sha1(data).hexdigest()==expected;jar.write_bytes(data)
# The upstream checksum is retained alongside the cached dependency on first use.
checksum=jar.with_suffix('.jar.sha1')
if not checksum.exists():checksum.write_text(urllib.request.urlopen(url+'.sha1',timeout=30).read().decode().strip())
assert hashlib.sha1(jar.read_bytes()).hexdigest()==checksum.read_text().strip()
sources=list((ROOT/'android/src/com/cube').rglob('*.java'))+[ROOT/'android/src/com/nyracube/app/TimerProvider.java',ROOT/'android/src/com/nyracube/app/PracticeScrambler.java']+list((ROOT/'tests/native_timer').rglob('*.java'))
command=['java','-jar',str(ROOT/'.toolcache/ecj-3.38.0.jar'),'-source','1.8','-target','1.8','-cp',str(jar),'-d',str(out/'classes'),*map(str,sources)]
r=subprocess.run(command,capture_output=True,text=True)
if r.returncode:raise RuntimeError(r.stdout+r.stderr)
fixtures=out/'fixtures.json'
r=subprocess.run(['java','-Xmx1g','-Dcfop.raw='+str(ROOT/'android/res/raw'),'-cp',str(out/'classes')+':'+str(jar),'EngineProbe',str(fixtures)],check=True,capture_output=True,text=True)
print(r.stdout,end='')
record=json.loads(fixtures.read_text());assert record['passed'] and len(record['scrambles'])==23
(out/'report.json').write_text(json.dumps({'version':'3.2.1','passed':True,'actual_native_provider_executed':True,'android_context_and_resources':'test doubles; real bundled Square-1 tables','puzzle_types':12,'scramble_fixtures':23,'cross_colors':6,'physical_android_device_tested':False,'json_test_dependency_sha1':checksum.read_text().strip()},indent=2)+'\n')
