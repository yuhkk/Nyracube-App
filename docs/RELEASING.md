# Android release preparation

The public Android repository is planned at [yuhkk/Nyracube-App](https://github.com/yuhkk/Nyracube-App). Use the contents of the audited Android source archive as its root, including hidden files and workflows. The archive is rooted at the Android project and includes its build scripts, assets, tests, vendor sources and licence notices.

## Build artifacts

In the development repository, run **Nyracube - signierte Android-APK** from the desired revision. This manual workflow uploads the signed APK and verification report, plus the matching Android source ZIP and its Git revision. Both use the same checkout. The workflow archives tracked files and audits the extracted archive before retrieving signing material.

For the public repository, the included **Android draft release** workflow runs manually on `main` in the `android-release` environment. It uses the existing `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEY_ALIAS` and `ANDROID_KEYSTORE_PASSWORD` secrets, uploads the build artifacts and creates a draft with the APK, corresponding source ZIP, checksums and verification report. The **Android checks** workflow builds an unsigned APK and requires no signing credentials.

## First public release

Local build and test results are recorded in [Nyracube 1.0.0 verification](RELEASE-1.0.0.md).

The planned tag is `v1.0.0`. Confirm the [audio redistribution permissions](ASSETS.md) before making the APK or source public. The public release assets should include `Nyracube_1.0.0.apk` and `Nyracube_1.0.0_android-source.zip`. Use the [changelog](../CHANGELOG.md) for release notes and the [installation guide](INSTALL.md) for JSON migration. The public download URL becomes available after publication.

For subsequent updates, increment the manifest's version code, update the visible version and keep the Android package and signing identity consistent.
