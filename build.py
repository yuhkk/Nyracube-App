#!/usr/bin/env python3
"""Build and sign the Android app using official Android tools.

Usage: python build.py --tools /path/to/tools --output /path/to/output
Tools layout: sdk-build-tools/android-15, sdk-platform/android-35,
              ecj-3.38.0.jar. See README.md for setup and updates.
"""
from pathlib import Path
import argparse,json,os,re,subprocess,zipfile,shutil,xml.etree.ElementTree as ET

ROOT=Path(__file__).resolve().parent

def run(args,env=None):
    command=Path(str(args[0]))
    if command.name in ('aapt2','zipalign') and command.is_file():
        command.chmod(0o755)
    result=subprocess.run([str(a) for a in args],check=True,env=env,capture_output=True,text=True)
    if result.stdout.strip():print(result.stdout.strip(),flush=True)
    if result.stderr.strip():print(result.stderr.strip(),flush=True)
    return result.stdout

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--tools',type=Path,default=ROOT/'.toolcache')
    p.add_argument('--output',type=Path,default=ROOT/'dist')
    p.add_argument('--signing-dir',type=Path,default=ROOT/'signing')
    p.add_argument('--unsigned',action='store_true',help='Build an aligned, unsigned APK for CI; no signing material needed')
    args=p.parse_args();tools=args.tools.resolve();out=args.output.resolve()
    bt=tools/'sdk-build-tools'/'android-15';android=tools/'sdk-platform'/'android-35'/'android.jar'
    assert android.exists() and (bt/'lib'/'d8.jar').exists(), 'Android SDK tools not found'
    for name in ['aapt2','zipalign']:(bt/name).chmod(0o755)
    build=ROOT/'build'
    if build.exists():shutil.rmtree(build)
    (build/'classes').mkdir(parents=True);(build/'dex').mkdir();out.mkdir(parents=True,exist_ok=True)
    manifest=ROOT/'android'/'AndroidManifest.xml'
    metadata=ET.parse(manifest).getroot().attrib
    ns='{http://schemas.android.com/apk/res/android}'
    version=metadata[ns+'versionName'];version_code=int(metadata[ns+'versionCode'])
    run([bt/'aapt2','compile','--dir',ROOT/'android'/'res','-o',build/'resources.zip'])
    run([bt/'aapt2','link','-I',android,'--manifest',manifest,'-A',ROOT/'web',
         '-o',build/'unsigned.apk',build/'resources.zip'])
    sources=list((ROOT/'android'/'src').rglob('*.java'))
    run(['java','-jar',tools/'ecj-3.38.0.jar','-source','1.8','-target','1.8',
         '-bootclasspath',android,'-d',build/'classes',*sources])
    classes=list((build/'classes').rglob('*.class'))
    run(['java','-cp',bt/'lib'/'d8.jar','com.android.tools.r8.D8','--release',
         '--lib',android,'--min-api','26','--output',build/'dex',*classes])
    with zipfile.ZipFile(build/'unsigned.apk','a',compression=zipfile.ZIP_DEFLATED) as apk:
        for dex in (build/'dex').glob('*.dex'):apk.write(dex,dex.name)
    run([bt/'zipalign','-f','4',build/'unsigned.apk',build/'aligned.apk'])
    target=out/(f'Nyracube_{version}_unsigned.apk' if args.unsigned else f'Nyracube_{version}.apk')
    verification='Unsigned validation build; not installable as a release.'
    if args.unsigned:
        shutil.copy2(build/'aligned.apk',target)
    else:
        signing=args.signing_dir.resolve();config=signing/'signing.json';key=signing/'update-key.p12'
        if not config.is_file() or not key.is_file():
            raise RuntimeError('Signing files missing. Use --unsigned for CI or --signing-dir with your private release key.')
        credentials=json.loads(config.read_text());env=os.environ.copy();env['CFOP_SIGNING_PASSWORD']=credentials['password']
        run(['java','-jar',bt/'lib'/'apksigner.jar','sign','--ks',key,'--ks-key-alias',credentials['alias'],
             '--ks-pass','env:CFOP_SIGNING_PASSWORD','--key-pass','env:CFOP_SIGNING_PASSWORD',
             '--v1-signing-enabled','true','--v2-signing-enabled','true','--v3-signing-enabled','true',
             '--v4-signing-enabled','false','--out',target,build/'aligned.apk'],env)
        verification=run(['java','-jar',bt/'lib'/'apksigner.jar','verify','--verbose','--print-certs',target])
    badging=run([bt/'aapt2','dump','badging',target])
    identity = re.search(
        r"^package: name='([^']+)' versionCode='([0-9]+)' versionName='([^']+)'",
        badging, re.MULTILINE,
    )
    expected = (metadata['package'], str(version_code), version)
    if metadata['package'] != 'com.nyracube.app' or not identity or identity.groups() != expected:
        raise RuntimeError(f'Unexpected APK identity. Expected {expected!r}')
    assert "minSdkVersion:'26'" in badging
    assert "application-label:'Nyracube'" in badging
    permissions=[node.attrib[ns+'name'] for node in ET.parse(manifest).getroot().findall('uses-permission')]
    assert permissions == ['android.permission.VIBRATE','android.permission.INTERNET',
        'android.permission.BLUETOOTH','android.permission.BLUETOOTH_ADMIN',
        'android.permission.ACCESS_FINE_LOCATION','android.permission.BLUETOOTH_SCAN',
        'android.permission.BLUETOOTH_CONNECT']
    manifest_root=ET.parse(manifest).getroot()
    for item in manifest_root.findall('uses-permission'):
        if item.attrib[ns+'name'] in ['android.permission.BLUETOOTH','android.permission.BLUETOOTH_ADMIN','android.permission.ACCESS_FINE_LOCATION']:
            assert item.attrib.get(ns+'maxSdkVersion')=='30'
        if item.attrib[ns+'name']=='android.permission.BLUETOOTH_SCAN':
            assert item.attrib.get(ns+'usesPermissionFlags')=='neverForLocation'
    assert "uses-permission: name='android.permission.VIBRATE'" in badging
    report={'apk':target.name,'bytes':target.stat().st_size,'package':identity[1],
        'version':version,'version_code':version_code,'minimum_android':'8.0','target_sdk':35,
        'permissions':permissions,'signature_verified':not args.unsigned,'verification':verification,'badging':badging}
    (out/'build_verification.json').write_text(json.dumps(report,indent=2))
    print('APK READY:',target,flush=True)

if __name__=='__main__':main()
