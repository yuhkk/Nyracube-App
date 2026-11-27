# Nyracube Android 1.0.0 release preparation

Prepared on 27 November 2026 from `feature/android-ui-update` at `5b9408969bef074a0445217b1f922a42458918e0`.

## Changes

- The Android package and Java application sources move to `com.nyracube.app`. The manifest, compiled APK checks, tutorial WebView origin and Java test fixtures use the new identity. The app is named Nyracube and displays version 1.0.0. Android version code starts at 1.
- The existing CFOP, notation, timer, Smartcube, gyro and UI implementations are carried over. The new package has separate app storage. JSON backups retain schema version 1 and record the new app version on export. The Windows source tree is identical to the starting revision.
- The manual signed build archives and audits the tracked Android source from the APK's Git revision. The source ZIP includes build tools setup scripts, resources, vendor sources and licence notices. Historical local QA reports stay in the development repository. The APK verification and source-revision reports accompany the respective artifacts.
- The Android README retains the banner and links to the planned public repository and installation guide. The source archive passes the filename and content audit for signing material, common credential formats and local identifiers. Existing upstream notices and attributions are retained.

## Verification

- `python build.py --unsigned` succeeded from the checkout and from the extracted Android source archive. Android SDK 35 `aapt2 dump badging` reported package `com.nyracube.app`, version name `1.0.0`, version code `1`, label `Nyracube`, and launcher `com.nyracube.app.MainActivity`. Android minimum API is 26 and target API is 35. APK signature verification confirmed the test APK was unsigned.
- An export from the 5.2.2 UI imported successfully into the 1.0.0 UI in a separate Chromium context. The test used the real backup file path through the UI and verified a timer solve and CFOP learning progress.
- The 52 existing JavaScript and Python test scripts were run using Chromium and JVM test doubles where applicable. 36 passed, including the native timer and CFOP scramble checks, localization, tutorial origin and player, Smartcube core/protocol, simulated Smartcube UI and solve analysis.
- The other 16 browser scripts reported failures. They cover older UI selectors, layout and interaction expectations. The same scripts also fail on the starting revision in the test environment. In particular, the public checks workflow currently includes the failing trainer layout and CFOP practice integration tests.

| Browser scripts with failures | |
| --- | --- |
| `algorithm-drill-ui`, `cfop-practice-integration`, `cfop-ui`, `course-ui` | `cube-help`, `feedback`, `hub`, `layout` |
| `notation-update`, `release350`, `smooth-transitions`, `timer-ui` | `trainer-layout`, `tutorial-ui`, `ui-v1.0`, `ui` |

## Before public distribution

Physical Android installation, native file dialogs, BLE, gyro and audio remain device checks. The signed Actions build was prepared for manual execution. The existing audio recordings still need redistribution clearance as described in [asset provenance](ASSETS.md).
