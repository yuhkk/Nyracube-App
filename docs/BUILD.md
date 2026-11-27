# Build the Android edition

The app uses Java, Android WebView and bundled web assets. There is no Gradle dependency or remote runtime content in the learning/timer screens. The included build script currently targets **Linux**, including Ubuntu or WSL2. A normal Windows shell is not supported by `setup_android_tools.py`.

## Requirements

- Python 3.10+, Java 17+ and an internet connection for the initial tool downloads.
- Node.js 22+ for locale generation/model checks. Browser tests additionally use Playwright.
- Android build tools 35.0.0, platform 35 and Eclipse ECJ 3.38.0; the setup script downloads the official packages and verifies their checksums.

```sh
python setup_android_tools.py
node scripts/build_locales.cjs
python build.py --unsigned
```

The result is `dist/Nyracube_1.0.0_unsigned.apk`. It is aligned but **not signed or installable as a release**. CI uses this path and needs no secret keys. Existing generated English assets are included; locale generation uses the pinned Acorn parser in `vendor-source/build-tools`.

## Signed owner build

Keep the existing private update key outside the repository. A signing directory contains `update-key.p12` and `signing.json` with keys `alias` and `password`. Never upload this directory, its JSON or passwords to an issue, commit or chat.

```sh
python build.py --signing-dir /absolute/path/to/private-signing
```

This creates the signed `dist/Nyracube_1.0.0.apk` and `build_verification.json`. The script verifies signing schemes, package, version name and code, permissions and minimum SDK. It deliberately fails if signing files are missing; it never silently creates a new update key.

For independent forks, create your own PKCS#12 signing identity using `keytool`, store the matching configuration privately and pass that directory. Your key cannot update the original maintainer’s installed APK. Consider a different package name for side-by-side installation.

## Checks

```sh
node scripts/audit_public.cjs
node tests/model.test.cjs
node tests/cfop-model.test.cjs
node tests/course-model.test.cjs
node tests/timer-core.test.cjs
node tests/reading-core.test.cjs
npm ci
npx playwright install chromium
node tests/locales.test.cjs
node tests/tutorial-player.test.cjs
node tests/trainer420.test.cjs
python tests/tutorial-native.test.py
python tests/tutorial-browser.test.py
```

Set `CFOP_TEST_BROWSER` to an existing Chromium executable if required. The local browser tests simulate native timer requests; production uses the real Java engine. A physical Android device is still needed to verify speaker output, haptics, system file dialogs and actual YouTube playback.

Existing reference fixtures cover 43 F2L algorithm variants, 64 CFOP cases/examples and the continuous 37-lesson course. No algorithms are changed by localisation.

### Regenerating launcher artwork

The approved full 108dp icon is `design/nyracube-app-icon.svg`; `design/app-icon-spec.json` records the selected glow. Run `node scripts/render_app_icon.cjs` after editing it (Playwright/Chromium required; `CFOP_TEST_BROWSER` can select an installed browser). It exports the transparent xxxhdpi glow, visible 72dp preview and matching banner. `python scripts/make_icons.py` regenerates the native vector glyphs and layer references while preserving the approved master SVG. The committed glow PNG lets normal Android builds run without a browser.

Marked CFOP cube glyphs use `design/cube-symbol-style.json`. Run `python scripts/make_icons.py` followed by `node scripts/build_locales.cjs` to regenerate the shared SVG/web symbols. The common Cross mask includes the top-middle and centre stickers on both visible side faces.

## Rebuild the GAN protocol bundle

The checked-in `web/vendor/gan-protocol.js` is ready for normal Android builds. To regenerate it after editing the protocol wrapper:

```sh
npm ci --prefix vendor-source/smartcube
node scripts/build_smartcube.cjs
npm run test:smart
node tests/smartcube-ui.test.cjs
node tests/smartcube-analysis.test.cjs
```

The builder resolves dependencies from `vendor-source/smartcube/node_modules` (or `NYRA_BUILD_MODULES`). Protocol source and lockfile are included; see `vendor-source/smartcube/provenance.json`. UI checks use the test-only encrypted peripheral, never a production mock. The 5.1.0 UI suite emits no GYRO events and does not rerun sensor testing. Physical Android BLE, speaker, permission and device firmware checks are still required.
