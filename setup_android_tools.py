#!/usr/bin/env python3
"""Download official build tools into .toolcache. Requires Python 3 and Java 17+."""
from pathlib import Path
import urllib.request,xml.etree.ElementTree as ET,hashlib,zipfile,concurrent.futures

root=Path(__file__).resolve().parent/'.toolcache'
root.mkdir(exist_ok=True)
base='https://dl.google.com/android/repository/'
tree=ET.fromstring(urllib.request.urlopen(base+'repository2-1.xml',timeout=60).read())
packages={e.attrib.get('path'):e for e in tree if e.tag.endswith('remotePackage')}
def tag(e):return e.tag.split('}')[-1]
items=[]
for key in ['build-tools;35.0.0','platforms;android-35']:
 for archive in packages[key].iter():
  if tag(archive)!='archive':continue
  host=next((x.text for x in archive if tag(x)=='host-os'),None)
  if host and host!='linux':continue
  complete=next(x for x in archive if tag(x)=='complete')
  url=next(x.text for x in complete if tag(x)=='url')
  checksum=next(x.text for x in complete if tag(x)=='checksum')
  items.append((key,base+url,checksum));break
items.append(('ecj','https://repo.maven.apache.org/maven2/org/eclipse/jdt/ecj/3.38.0/ecj-3.38.0.jar','86b2e4ab1d6aef91cb21f4d2ec364afb75d05b2c'))
def fetch(item):
 key,url,checksum=item;path=root/url.split('/')[-1]
 if path.exists() and hashlib.sha1(path.read_bytes()).hexdigest()!=checksum:
  path.unlink()
 if not path.exists():
  print('Downloading',key,flush=True)
  partial=path.with_suffix(path.suffix+'.part')
  with urllib.request.urlopen(url,timeout=150) as r,partial.open('wb') as f:
   while chunk:=r.read(1024*1024):f.write(chunk)
  assert hashlib.sha1(partial.read_bytes()).hexdigest()==checksum, 'Incomplete or invalid download: '+key
  partial.replace(path)
 assert hashlib.sha1(path.read_bytes()).hexdigest()==checksum
 if path.suffix=='.zip':
  dest=root/('sdk-build-tools' if key.startswith('build-tools') else 'sdk-platform')
  if not dest.exists():
   with zipfile.ZipFile(path) as z:z.extractall(dest)
 print('READY',key,flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:list(pool.map(fetch,items))
