#!/usr/bin/env bash
set -euo pipefail

# Run in the Android source root, either in the development checkout or the public repository.
revision=$(git rev-parse --verify HEAD)
prefix=$(git rev-parse --show-prefix)
tree=$revision
if [[ -n "$prefix" ]]; then
    tree="$revision:${prefix%/}"
fi
version=$(python -c 'from xml.etree.ElementTree import parse; print(parse("android/AndroidManifest.xml").getroot().attrib["{http://schemas.android.com/apk/res/android}versionName"])')

archive="dist/Nyracube_${version}_android-source.zip"
mkdir -p dist
scratch=$(mktemp -d)
trap 'rm -rf -- "$scratch"' EXIT
git -C "$(git rev-parse --show-toplevel)" archive --format=zip --output="$scratch/source.zip" "$tree"
unzip -q "$scratch/source.zip" -d "$scratch/source"
node "$scratch/source/scripts/audit_public.cjs"
mv -- "$scratch/source.zip" "$archive"
printf '%s\n' "$revision" > dist/source-revision.txt
